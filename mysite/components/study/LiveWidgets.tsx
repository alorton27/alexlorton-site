"use client";

import { useEffect, useMemo, useState } from "react";
import type { Race, Widget } from "@/lib/study/content";
import type { Gameday, Game, Post, RunSummary } from "@/lib/study/live";
import { buildRaceMap } from "@/lib/study/racemap";

type Of<T extends Widget["type"]> = Extract<Widget, { type: T }>;

/* ── Shared: fetch a live feed once per page view (the CDN caches it) ── */

const cache = new Map<string, Promise<unknown>>();
function useLive<T>(kind: "blog" | "gameday" | "strava"): { data: T | null; state: "loading" | "ok" | "none" } {
  const [s, setS] = useState<{ data: T | null; state: "loading" | "ok" | "none" }>({ data: null, state: "loading" });
  useEffect(() => {
    let live = true;
    if (!cache.has(kind)) {
      cache.set(
        kind,
        fetch(`/api/live/${kind}`)
          .then((r) => (r.ok ? r.json() : { data: null }))
          .then((j) => j.data ?? null)
          .catch(() => null)
      );
    }
    cache.get(kind)!.then((data) => live && setS({ data: data as T | null, state: data ? "ok" : "none" }));
    return () => {
      live = false;
    };
  }, [kind]);
  return s;
}

const TZ = "America/New_York";
const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString("en-US", { timeZone: TZ, ...opts });
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Skeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div className="wg-skel" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} style={{ width: `${90 - i * 25}%` }} />
      ))}
    </div>
  );
}

/* ── Countdown ── */

/** Today's date in New York as YYYY-MM-DD. */
const nyToday = (now: number) => new Date(now).toLocaleDateString("en-CA", { timeZone: TZ });
const dayNum = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};

export function Countdown({ w, glow }: { w: Of<"countdown">; glow: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!w.date || !w.label) return null;
  if (now === null) return <Skeleton lines={1} />;
  // Whole calendar days in New York, so it ticks over at midnight there.
  const days = dayNum(w.date) - dayNum(nyToday(now));
  if (days < 0) return null;
  const [y, m, d] = w.date.split("-").map(Number);
  let when = new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });
  if (w.time) {
    const [hh, mm] = w.time.split(":").map(Number);
    when += ` · ${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"} ET`;
  }
  const body = (
    <>
      <span className="n" style={{ color: glow }}>
        {days === 0 ? "Today" : days}
      </span>
      {days > 0 && <span className="u">{days === 1 ? "day to go" : "days to go"}</span>}
      <span className="l">
        <b>{w.label}</b>
        <span>{when}</span>
      </span>
    </>
  );
  return w.url ? (
    <a className="wg-count" href={w.url} {...(/^https?:/.test(w.url) ? ext : {})}>
      {body}
    </a>
  ) : (
    <div className="wg-count">{body}</div>
  );
}

/* ── Latest blog posts ── */

export function Posts({ w }: { w: Of<"posts"> }) {
  const { data, state } = useLive<Post[]>("blog");
  if (state === "loading") return <Skeleton lines={3} />;
  if (!data?.length) return null;
  return (
    <ul className="wg-posts">
      {data.slice(0, w.count || 3).map((p) => (
        <li key={p.link}>
          <a href={p.link} {...ext}>
            <span className="t">{p.title}</span>
            {p.excerpt && <span className="x">{p.excerpt}</span>}
            {p.date && <span className="d">{fmtDate(p.date, { month: "short", day: "numeric", year: "numeric" })}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ── Ohio State: last result, next game ── */

const vs = (g: Game) => `${g.site === "away" ? "at" : "vs"} ${g.rank ? `#${g.rank} ` : ""}${g.opponent}`;

export function GamedayWidget({ glow }: { glow: string }) {
  const { data, state } = useLive<Gameday>("gameday");
  if (state === "loading") return <Skeleton lines={2} />;
  if (!data || (!data.last && !data.next)) return null;
  const { last, next } = data;
  return (
    <div className="wg-game">
      {last && last.result && (
        <div className="row">
          <span className="k">Last game</span>
          <span className={`res ${last.result}`} aria-label={last.result === "W" ? "Win" : last.result === "L" ? "Loss" : "Tie"}>
            {last.result}
          </span>
          <span className="m">
            <b>
              {last.us}–{last.them}
            </b>{" "}
            {vs(last)}
          </span>
          <span className="d">{fmtDate(last.date, { month: "short", day: "numeric" })}</span>
        </div>
      )}
      {next && (
        <div className="row">
          <span className="k">Next up</span>
          <span className="res next" style={{ color: glow, borderColor: glow }} aria-hidden="true">
            ›
          </span>
          <span className="m">
            <b>{vs(next)}</b>
            {next.note && <span className="note"> · {next.note}</span>}
          </span>
          <span className="d">
            {fmtDate(next.date, { weekday: "short", month: "short", day: "numeric" })}
            {!next.tbd && ` · ${new Date(next.date).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" })} ET`}
            {next.tv && ` · ${next.tv}`}
          </span>
        </div>
      )}
      {!next && <p className="wg-fine">No game on the schedule yet. See you next season.</p>}
    </div>
  );
}

/* ── Strava: latest public run ── */

const clock = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.round(s % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};
const ago = (iso: string) => {
  // Strava's local start time has no zone; compare as if it were UTC on both sides.
  const d = new Date(iso.endsWith("Z") ? iso : iso + "Z");
  const today = new Date();
  const t0 = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const t1 = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const n = Math.round((t0 - t1) / 86_400_000);
  if (n <= 0) return "Today";
  if (n === 1) return "Yesterday";
  if (n < 7) return d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
};

export function StravaWidget({ glow }: { glow: string }) {
  const { data, state } = useLive<RunSummary>("strava");
  if (state === "loading") return <Skeleton lines={2} />;
  if (!data?.latest) return null;
  const r = data.latest;
  return (
    <a className="wg-run" href={r.url} {...ext}>
      <span className="top">
        <span className="when">{ago(r.date)}</span>
        <span className="name">{r.name}</span>
      </span>
      <span className="nums">
        <span>
          <b style={{ color: glow }}>{r.miles.toFixed(r.miles < 10 ? 2 : 1)}</b> mi
        </span>
        <span>
          <b>{clock(r.paceSec)}</b> /mi
        </span>
        <span>
          <b>{clock(r.movingSec)}</b> time
        </span>
      </span>
      <span className="foot">
        {data.weekRuns > 0 && (
          <span>
            {data.weekMiles} mi over {data.weekRuns} run{data.weekRuns === 1 ? "" : "s"} this week
          </span>
        )}
        <span className="via">View on Strava ↗</span>
      </span>
    </a>
  );
}

/* ── Marathon map ── */

export function RaceMapWidget({ races }: { races?: Race[] }) {
  const map = useMemo(() => buildRaceMap(races), [races]);
  const [hover, setHover] = useState<number | null>(null);
  const maxN = Math.max(1, ...map.pins.map((p) => p.races));
  const rOf = (n: number) => 3.5 + 5 * Math.sqrt(n / maxN);
  const finishes = map.pins.reduce((s, p) => s + p.races, 0);
  // Name the biggest pins on the map itself, skipping any label that would collide; the rest are in tooltips.
  const labels = useMemo(() => {
    const placed = new Map<number, { x: number; y: number; anchor: "middle" | "start" | "end" }>();
    const boxes: { x0: number; x1: number; y0: number; y1: number; frame: string }[] = [];
    const order = map.pins.map((p, i) => i).sort((a, b) => map.pins[b].races - map.pins[a].races).slice(0, 5);
    for (const i of order) {
      const p = map.pins[i];
      const f = map.frames.find((fr) => fr.name === p.frame)!;
      const w = p.label.length * 5.1;
      const r = rOf(p.races);
      const tries = [
        { x: p.x, y: p.y - r - 4, anchor: "middle" as const, x0: p.x - w / 2, x1: p.x + w / 2 },
        { x: p.x, y: p.y + r + 10, anchor: "middle" as const, x0: p.x - w / 2, x1: p.x + w / 2 },
        { x: p.x + r + 3, y: p.y + 3, anchor: "start" as const, x0: p.x + r + 3, x1: p.x + r + 3 + w },
        { x: p.x - r - 3, y: p.y + 3, anchor: "end" as const, x0: p.x - r - 3 - w, x1: p.x - r - 3 },
      ];
      for (const t of tries) {
        const box = { x0: t.x0, x1: t.x1, y0: t.y - 8, y1: t.y + 1, frame: p.frame };
        if (box.x0 < 1 || box.x1 > f.W - 1 || box.y0 < 1 || box.y1 > f.H - 1) continue;
        const hitsLabel = boxes.some((o) => o.frame === box.frame && box.x0 < o.x1 + 3 && box.x1 > o.x0 - 3 && box.y0 < o.y1 + 1 && box.y1 > o.y0 - 1);
        const hitsPin = map.pins.some(
          (q, j) => j !== i && q.frame === p.frame && q.x + rOf(q.races) > box.x0 && q.x - rOf(q.races) < box.x1 && q.y + rOf(q.races) > box.y0 && q.y - rOf(q.races) < box.y1
        );
        if (hitsLabel || hitsPin) continue;
        boxes.push(box);
        placed.set(i, { x: t.x, y: t.y, anchor: t.anchor });
        break;
      }
    }
    return placed;
  }, [map]);
  if (!map.pins.length) return null;
  const h = hover === null ? null : map.pins[hover];
  return (
    <figure className="wg-map">
      <div className="frames">
        {map.frames.map((f) => (
          <div key={f.name} className={`fr ${f.name}`} style={{ flex: f.W }}>
            <svg viewBox={`0 0 ${f.W} ${f.H}`} role="img" aria-label={f.name === "us" ? "North America" : "Europe"}>
              <path d={f.d} className="land" />
              {map.pins.map((p, i) =>
                p.frame !== f.name ? null : (
                  <g key={i}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={rOf(p.races)}
                      className={`pin${hover === i ? " on" : ""}`}
                      tabIndex={0}
                      aria-label={`${p.cities.join(", ")}: ${p.races} marathon${p.races === 1 ? "" : "s"}`}
                      onMouseEnter={() => setHover(i)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                    />
                    {/* Bigger invisible hit area */}
                    <circle cx={p.x} cy={p.y} r={Math.max(10, rOf(p.races) + 4)} className="hit" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} aria-hidden="true" />
                    {labels.has(i) && (
                      <text x={labels.get(i)!.x} y={labels.get(i)!.y} className="lbl" textAnchor={labels.get(i)!.anchor}>
                        {p.label}
                      </text>
                    )}
                  </g>
                )
              )}
            </svg>
            {h && h.frame === f.name && (
              <span
                className={`tip${h.x / f.W > 0.7 ? " r" : h.x / f.W < 0.3 ? " l" : ""}`}
                role="status"
                style={{ left: `${(h.x / f.W) * 100}%`, top: `${(h.y / f.H) * 100}%` }}
              >
                <b>{h.label}</b>
                <span>
                  {h.races} marathon{h.races === 1 ? "" : "s"}
                  {h.cities.length > 1 ? ` in ${h.cities.join(", ")}` : ""}
                </span>
              </span>
            )}
          </div>
        ))}
      </div>
      <figcaption>
        {finishes} finishes in {map.cities} cities across {map.countries} countr{map.countries === 1 ? "y" : "ies"}.
      </figcaption>
    </figure>
  );
}
