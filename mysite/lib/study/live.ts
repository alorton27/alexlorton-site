import { XMLParser } from "fast-xml-parser";
import he from "he";
import { getIntegration, setIntegration } from "./store";

/**
 * Server-only fetchers for the live widgets. Each returns a small, display-ready
 * shape (never raw upstream data) or null when the source is unavailable, so a
 * widget simply hides instead of breaking the pop-out.
 */

const TIMEOUT = 5000;
const get = (url: string, init: RequestInit & { next?: { revalidate: number } } = {}) =>
  fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT) });

/* ── Latest blog posts (Substack RSS) ── */

export type Post = { title: string; link: string; date: string; excerpt: string };

const text = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o.__cdata === "string") return o.__cdata;
    if (typeof o["#text"] === "string") return o["#text"];
  }
  return v == null ? "" : String(v);
};
const plain = (html: string) => he.decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

export async function latestPosts(): Promise<Post[] | null> {
  const url = process.env.SUBSTACK_FEED_URL || "https://alexlorton.substack.com/feed";
  const res = await get(url, { headers: { accept: "application/rss+xml, text/xml" }, next: { revalidate: 1800 } });
  if (!res.ok) return null;
  const xml = await res.text();
  const parsed = new XMLParser({ ignoreAttributes: true, cdataPropName: "__cdata" }).parse(xml);
  const raw = parsed?.rss?.channel?.item;
  const items: unknown[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return items
    .map((it) => {
      const o = it as Record<string, unknown>;
      const link = text(o.link).trim();
      const date = new Date(text(o.pubDate));
      const excerpt = plain(text(o.description) || text(o["content:encoded"]));
      return {
        title: plain(text(o.title)).slice(0, 200),
        link: /^https:\/\//.test(link) ? link : "",
        date: Number.isNaN(date.getTime()) ? "" : date.toISOString(),
        excerpt: excerpt.length > 160 ? excerpt.slice(0, 157).replace(/\s+\S*$/, "") + "…" : excerpt,
      };
    })
    .filter((p) => p.title && p.link)
    .slice(0, 5);
}

/* ── Ohio State: last result and next game (ESPN's public schedule feed) ── */

export type Game = {
  date: string;
  opponent: string;
  rank?: number;
  site: "home" | "away" | "neutral";
  note?: string;
  // Finished games
  us?: number;
  them?: number;
  result?: "W" | "L" | "T";
  // Upcoming games
  tv?: string;
  tbd?: boolean;
};
export type Gameday = { last: Game | null; next: Game | null };

const OSU = "194";
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const score = (v: unknown): number | undefined => {
  const n = typeof v === "object" && v ? Number(obj(v).value ?? obj(v).displayValue) : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

function toGame(ev: unknown): (Game & { done: boolean; t: number }) | null {
  const e = obj(ev);
  const comp = obj(arr(e.competitions)[0]);
  const teams = arr(comp.competitors).map(obj);
  const us = teams.find((c) => String(obj(c.team).id ?? c.id) === OSU);
  const them = teams.find((c) => c !== us);
  const t = Date.parse(String(e.date ?? comp.date ?? ""));
  if (!us || !them || !Number.isFinite(t)) return null;
  const status = obj(obj(comp.status).type ?? obj(e.status).type);
  const done = status.completed === true;
  const team = obj(them.team);
  const rank = Number(obj(them.curatedRank).current);
  const g: Game & { done: boolean; t: number } = {
    date: new Date(t).toISOString(),
    opponent: String(team.shortDisplayName || team.location || team.displayName || "TBD"),
    site: comp.neutralSite === true ? "neutral" : us.homeAway === "home" ? "home" : "away",
    done,
    t,
  };
  if (rank >= 1 && rank <= 25) g.rank = rank;
  const note = String(obj(arr(comp.notes)[0]).headline ?? "").trim();
  if (note) g.note = note.slice(0, 80);
  if (done) {
    g.us = score(us.score);
    g.them = score(them.score);
    if (g.us !== undefined && g.them !== undefined) g.result = g.us > g.them ? "W" : g.us < g.them ? "L" : "T";
  } else {
    const tv = obj(obj(arr(comp.broadcasts)[0]).media).shortName ?? obj(arr(comp.geoBroadcasts)[0]).media;
    if (typeof tv === "string" && tv) g.tv = tv.slice(0, 20);
    if (comp.timeValid === false || e.timeValid === false) g.tbd = true;
  }
  return g;
}

async function schedule(query: string): Promise<unknown[]> {
  try {
    const r = await get(`https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/${OSU}/schedule?${query}`, { next: { revalidate: 1800 } });
    return r.ok ? arr(obj(await r.json()).events) : [];
  } catch {
    return [];
  }
}

export async function gameday(): Promise<Gameday | null> {
  // Without a season type ESPN returns only the current phase (often an empty postseason), so ask for both.
  let events = (await Promise.all([schedule("seasontype=2"), schedule("seasontype=3")])).flat();
  // In the offseason, fall back to last season for the most recent result.
  if (!events.some((e) => obj(obj(obj(arr(obj(e).competitions)[0]).status).type).completed === true)) {
    const year = new Date().getUTCFullYear() - (new Date().getUTCMonth() < 7 ? 1 : 0) - 1;
    events = events.concat((await Promise.all([schedule(`season=${year}&seasontype=2`), schedule(`season=${year}&seasontype=3`)])).flat());
  }
  const seen = new Set<string>();
  const games = events
    .filter((ev) => {
      const id = String(obj(ev).id ?? "");
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .map(toGame)
    .filter((g): g is NonNullable<typeof g> => g !== null)
    .sort((a, b) => a.t - b.t);
  if (!games.length) return null;
  const strip = (g: (typeof games)[number] | undefined): Game | null => {
    if (!g) return null;
    const { done, t, ...rest } = g;
    void done;
    void t;
    return rest;
  };
  return { last: strip(games.filter((g) => g.done).at(-1)), next: strip(games.find((g) => !g.done)) };
}

/* ── Strava: most recent public run ── */

export type StravaTokens = { access_token: string; refresh_token: string; expires_at: number; athlete?: { id?: number; firstname?: string } };
export type Run = {
  date: string;
  name: string;
  miles: number;
  movingSec: number;
  paceSec: number; // per mile
  climbFt?: number;
  url: string;
};
export type RunSummary = { latest: Run | null; weekMiles: number; weekRuns: number };

export const stravaConfigured = () => Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);

async function stravaToken(): Promise<string | null> {
  const t = await getIntegration<StravaTokens>("strava");
  if (!t?.refresh_token) return null;
  if (t.access_token && t.expires_at * 1000 > Date.now() + 120_000) return t.access_token;
  const res = await get("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.STRAVA_CLIENT_ID ?? "",
      client_secret: process.env.STRAVA_CLIENT_SECRET ?? "",
      grant_type: "refresh_token",
      refresh_token: t.refresh_token,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[strava] token refresh failed:", res.status);
    return null;
  }
  const n = (await res.json()) as StravaTokens;
  // Strava can rotate the refresh token; always keep the newest one.
  await setIntegration("strava", { ...t, access_token: n.access_token, refresh_token: n.refresh_token || t.refresh_token, expires_at: n.expires_at });
  return n.access_token;
}

let runCache: { at: number; data: RunSummary } | null = null;

export async function latestRun(): Promise<RunSummary | null> {
  // Strava allows 100 requests per 15 minutes; keep well clear of that.
  if (runCache && Date.now() - runCache.at < 10 * 60_000) return runCache.data;
  if (!stravaConfigured()) return null;
  const token = await stravaToken();
  if (!token) return null;
  const res = await get("https://www.strava.com/api/v3/athlete/activities?per_page=30", {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[strava] activities failed:", res.status);
    return runCache?.data ?? null;
  }
  const acts = arr(await res.json()).map(obj);
  // Only runs anyone can already see on Strava: nothing private or followers-only.
  const runs = acts.filter((a) => /run/i.test(String(a.sport_type ?? a.type ?? "")) && a.private !== true && a.visibility === "everyone");
  const MI = 1609.344;
  const toRun = (a: Obj): Run => {
    const miles = Number(a.distance) / MI;
    const movingSec = Number(a.moving_time);
    const climb = Number(a.total_elevation_gain);
    return {
      date: String(a.start_date_local ?? a.start_date ?? ""),
      name: String(a.name ?? "").slice(0, 80),
      miles: Math.round(miles * 100) / 100,
      movingSec,
      paceSec: miles > 0 ? Math.round(movingSec / miles) : 0,
      ...(climb > 0 ? { climbFt: Math.round(climb * 3.28084) } : {}),
      url: `https://www.strava.com/activities/${Number(a.id)}`,
    };
  };
  const weekAgo = Date.now() - 7 * 86_400_000;
  const week = runs.filter((a) => Date.parse(String(a.start_date ?? "")) >= weekAgo);
  const data: RunSummary = {
    latest: runs[0] ? toRun(runs[0]) : null,
    weekMiles: Math.round((week.reduce((s, a) => s + Number(a.distance || 0), 0) / MI) * 10) / 10,
    weekRuns: week.length,
  };
  runCache = { at: Date.now(), data };
  return data;
}
