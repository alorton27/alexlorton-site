import { PANEL_IDS, type PanelContent, type Race, type Row, type StudyContent, type Widget } from "./content";

/**
 * Normalises content coming from the admin (or the database) into the exact
 * StudyContent shape: known keys only, strings trimmed to sensible lengths,
 * list sizes capped, and links limited to safe schemes. Anything missing or
 * malformed falls back to `fallback`, so the scene always has something to show.
 */

const LIMITS = { short: 120, title: 200, intro: 2000, cell: 300, url: 500 };
const MAX = { stats: 6, rows: 40, sections: 8, races: 300, widgets: 12, buttons: 6, photos: 24, cards: 100, quotes: 100, places: 250, events: 40 };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function str(v: unknown, max: number, fallback = ""): string {
  if (typeof v !== "string") return fallback;
  // Drop control characters (keep newlines and tabs), trim, cap length.
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

/** Allows https/http, mailto, same-site paths ("/blog") and in-scene links ("#contact"). */
export function safeUrl(v: unknown): string {
  const s = str(v, LIMITS.url);
  if (!s) return "";
  if (/^#[a-z]+$/.test(s)) return s;
  if (/^\/(?!\/)[^\s]*$/.test(s)) return s;
  if (/^mailto:[^\s]+$/i.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch {
    /* not a URL */
  }
  return "";
}

const color = (v: unknown, fallback: string) =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;

function rows(v: unknown, max = MAX.rows): Row[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(isObj)
    .slice(0, max)
    .map((r) => {
      const row: Row = { a: str(r.a, LIMITS.cell), b: str(r.b, LIMITS.cell) };
      const href = safeUrl(r.href);
      if (href) row.href = href;
      if (r.hidden === true) row.hidden = true;
      return row;
    })
    .filter((r) => r.a || r.b);
}

function races(v: unknown): Race[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(isObj)
    .slice(0, MAX.races)
    .map((r) => {
      const race: Race = { race: str(r.race, LIMITS.short), date: str(r.date, 10), time: str(r.time, 8) };
      const note = str(r.note, 80);
      if (note) race.note = note;
      return race;
    })
    .filter((r) => r.race && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && /^\d{1,2}:\d{2}:\d{2}$/.test(r.time));
}

/** Photo sources: our own files ("/study/x.jpg") or https images (Supabase Storage uploads). */
export function safeImage(v: unknown): string {
  const s = safeUrl(v);
  return s.startsWith("/") || /^https?:\/\//.test(s) ? s : "";
}

const list = (v: unknown, max: number): Obj[] => (Array.isArray(v) ? v.filter(isObj).slice(0, max) : []);

function widgets(v: unknown): Widget[] {
  const seen = new Set<string>();
  return list(v, MAX.widgets)
    .map((w, i): Widget | null => {
      let id = typeof w.id === "string" && /^[a-z0-9-]{1,40}$/i.test(w.id) ? w.id : `w${i + 1}`;
      if (seen.has(id)) id = `${id}-${i + 1}`;
      seen.add(id);
      const title = str(w.title, LIMITS.short);
      const base = title ? { id, title } : { id };
      switch (w.type) {
        case "buttons":
          return {
            ...base,
            type: "buttons",
            buttons: list(w.buttons, MAX.buttons)
              .map((b) => ({ label: str(b.label, 60), url: safeUrl(b.url) }))
              .filter((b) => b.label && b.url),
          };
        case "carousel":
          return {
            ...base,
            type: "carousel",
            photos: list(w.photos, MAX.photos)
              .map((p) => {
                const photo: { src: string; alt: string; caption?: string } = { src: safeImage(p.src), alt: str(p.alt, 200) };
                const caption = str(p.caption, 200);
                if (caption) photo.caption = caption;
                return photo;
              })
              .filter((p) => p.src),
          };
        case "cards":
          return {
            ...base,
            type: "cards",
            cards: list(w.cards, MAX.cards)
              .map((c) => ({ front: str(c.front, 200), back: str(c.back, 400) }))
              .filter((c) => c.front || c.back),
          };
        case "quotes":
          return {
            ...base,
            type: "quotes",
            quotes: list(w.quotes, MAX.quotes)
              .map((q) => ({ text: str(q.text, 600), by: str(q.by, 120) }))
              .filter((q) => q.text),
          };
        case "travelmap": {
          const raw = Array.isArray(w.places) ? w.places : [];
          const places = [...new Set(raw.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, 60)).filter(Boolean))].slice(0, MAX.places);
          return { ...base, type: "travelmap", places };
        }
        case "timeline":
          return {
            ...base,
            type: "timeline",
            events: list(w.events, MAX.events)
              .map((e) => {
                const ev: { date: string; title: string; detail?: string } = { date: str(e.date, 40), title: str(e.title, LIMITS.short) };
                const detail = str(e.detail, LIMITS.cell);
                if (detail) ev.detail = detail;
                return ev;
              })
              .filter((e) => e.date || e.title),
          };
        case "countdown": {
          const date = str(w.date, 10);
          const time = str(w.time, 5);
          const url = safeUrl(w.url);
          return {
            ...base,
            type: "countdown",
            label: str(w.label, LIMITS.short),
            date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
            ...(/^\d{2}:\d{2}$/.test(time) ? { time } : {}),
            ...(url ? { url } : {}),
          };
        }
        case "posts":
          return { ...base, type: "posts", count: Math.min(5, Math.max(1, Math.round(Number(w.count) || 3))) };
        case "gameday":
        case "strava":
        case "racemap":
          return { ...base, type: w.type };
        default:
          return null;
      }
    })
    .filter((w): w is Widget => w !== null);
}

function panel(v: unknown, fb: PanelContent): PanelContent {
  if (!isObj(v)) return fb;
  const stats = Array.isArray(v.stats)
    ? v.stats
        .filter(isObj)
        .slice(0, MAX.stats)
        .map((s) => ({ v: str(s.v, 40), k: str(s.k, LIMITS.short) }))
        .filter((s) => s.v || s.k)
    : fb.stats;
  const out: PanelContent = {
    kicker: str(v.kicker, LIMITS.short, fb.kicker),
    title: str(v.title, LIMITS.title, fb.title),
    intro: str(v.intro, LIMITS.intro, fb.intro),
    // Colours belong to the scene design; they aren't editable in the admin.
    accent: color(v.accent, fb.accent),
    glow: color(v.glow, fb.glow),
    stats,
    rows: Array.isArray(v.rows) ? rows(v.rows) : fb.rows,
    cta: str(v.cta, LIMITS.short),
    ctaUrl: safeUrl(v.ctaUrl),
  };
  if (Array.isArray(v.widgets) || fb.widgets) {
    out.widgets = widgets(Array.isArray(v.widgets) ? v.widgets : fb.widgets);
  }
  if (Array.isArray(v.layout) || fb.layout) {
    const src = Array.isArray(v.layout) ? v.layout : fb.layout ?? [];
    out.layout = [...new Set(src.filter((k): k is string => typeof k === "string" && /^(stats|chart|books|list|w:[a-z0-9-]{1,40})$/i.test(k)))].slice(0, 40);
  }
  if (Array.isArray(v.races) || fb.races) {
    out.races = races(Array.isArray(v.races) ? v.races : fb.races);
  }
  if (Array.isArray(v.sections) || fb.sections) {
    const src = Array.isArray(v.sections) ? v.sections : fb.sections ?? [];
    out.sections = src
      .filter(isObj)
      .slice(0, MAX.sections)
      .map((s) => ({ h: str(s.h, LIMITS.short), rows: rows(s.rows) }));
  }
  return out;
}

export function sanitizeContent(input: unknown, fallback: StudyContent): StudyContent {
  const src = isObj(input) ? input : {};
  const home = isObj(src.home) ? src.home : {};
  const out = {
    home: {
      kicker: str(home.kicker, LIMITS.short, fallback.home.kicker),
      title: str(home.title, LIMITS.title, fallback.home.title),
      intro: str(home.intro, LIMITS.intro, fallback.home.intro),
    },
  } as StudyContent;
  for (const id of PANEL_IDS) out[id] = panel(src[id], fallback[id]);
  return out;
}
