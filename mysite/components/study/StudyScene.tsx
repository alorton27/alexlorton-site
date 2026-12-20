"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { SCENE_SVG } from "./scene-svg";
import StudyPanel from "./StudyPanel";
import hotspotData from "@/content/study-hotspots.json";
import { PANEL_IDS, type PanelContent, type PanelId, type StudyContent } from "@/lib/study/content";
import "./study.css";

type SpotId = PanelId | "lamp";
type Hotspot = (typeof hotspotData.hotspots)[number] & { id: SpotId };
const HOTSPOTS = hotspotData.hotspots as Hotspot[];
const VIDEO = hotspotData.extraHotspots.find((h) => h.id === "game-video")!;
const LOCK = hotspotData.extraHotspots.find((h) => h.id === "admin-lock")!;
const YOUTUBE_URL = "https://www.youtube.com/watch?v=J9yLHd52u2g";

const isPanel = (id: string): id is PanelId => (PANEL_IDS as readonly string[]).includes(id);

/** Phone "In the study" list: panel id, fallback label, where it lives in the room. */
const EXPLORE: [PanelId, string, string][] = [
  ["about", "Hi, I’m Alex", "The window"],
  ["career", "Professional background", "The laptop"],
  ["education", "Education", "Wharton diploma"],
  ["running", "Running", "Bib and medals"],
  ["buckeyes", "Ohio State", "The pennant"],
  ["life", "Off the clock", "Kids’ drawing"],
  ["writing", "Blog", "Notebook"],
  ["books", "Reading list", "Bookshelf"],
  ["lab", "Projects", "Filing cabinet"],
  ["contact", "Get in touch", "Inbox tray"],
];
/** The "In the study" list: used under the room on phones and in the Browse-as-a-list pop-out. */
export function ExploreList({ content, onOpen }: { content: StudyContent; onOpen: (id: PanelId) => void }) {
  return (
    <ul className="study-explore-list">
      {EXPLORE.map(([id, fallback, where]) => (
        <li key={id}>
          <button type="button" aria-haspopup="dialog" onClick={() => onOpen(id)}>
            <span className="t">
              <span className="l">{content[id]?.kicker || fallback}</span>
              <span className="w">{where}</span>
            </span>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3l5 5-5 5" stroke="#B9B0A0" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The Browse-as-a-list pop-out's header text. */
const INDEX_PANEL: PanelContent = {
  kicker: "In the study",
  title: "Everything in the room.",
  intro: "Prefer a list? Pick anything to open it.",
  accent: "#8A5A00",
  glow: "#E9C88E",
  stats: [],
  rows: [],
  cta: "",
};

const ROOMBA_MS = 22_900; // matches @keyframes study-roomba in study.css

const ADMIN_URL = "/login?callbackUrl=/dashboard/study";

/** Scene-pixel box → CSS vars consumed by .study-abs */
const box = (r: { x: number; y: number; w: number; h: number }) =>
  ({ "--x": r.x, "--y": r.y, "--w": r.w, "--h": r.h }) as CSSProperties;

/** Rough NYC daylight check (sunrise/sunset by month), from the prototype's nycDay(). */
function nycIsDay(): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "numeric",
      month: "numeric",
      hour12: false,
    }).formatToParts(new Date());
    const get = (t: string) => parseInt(parts.find((p) => p.type === t)?.value ?? "", 10);
    const h = (get("hour") % 24) + get("minute") / 60;
    const m = get("month") - 1;
    if (Number.isNaN(h) || Number.isNaN(m)) throw new Error("bad date parts");
    const rise = [7.2, 6.9, 7.0, 6.5, 5.8, 5.4, 5.5, 6.0, 6.6, 7.1, 6.6, 7.1][m];
    const set = [16.8, 17.4, 19.0, 19.6, 20.1, 20.5, 20.5, 20.0, 19.2, 18.4, 16.8, 16.5][m];
    return h >= rise && h < set;
  } catch {
    return Math.random() < 0.5;
  }
}

export default function StudyScene({ content }: { content: StudyContent }) {
  const [open, setOpen] = useState<PanelId | "index" | null>(null);
  const [hover, setHover] = useState<SpotId | null>(null);
  const [lamp, setLamp] = useState(true);
  const [day, setDay] = useState(false);
  // Easter eggs
  const [bloom, setBloom] = useState(false);
  const [dad, setDad] = useState(false);
  const [roomba, setRoomba] = useState<"idle" | "run" | "clean">("idle");
  const [sky, setSky] = useState<"idle" | "plane" | "pigeon">("idle");
  const svgHost = useRef<HTMLDivElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  // Sky follows the real time in New York (set after mount to avoid a hydration mismatch).
  useEffect(() => setDay(nycIsDay()), []);

  // Deep links: /?open=running opens that pop-out (the project pages link back with ?open=lab).
  useEffect(() => {
    const url = new URL(window.location.href);
    const id = url.searchParams.get("open");
    if (id && isPanel(id)) {
      setOpen(id);
      url.searchParams.delete("open");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, []);

  // Rare visitors: the roomba, and a plane (night) or pigeon (day) at the window.
  // Each run ends when its CSS animation really finishes (animationend), not on a timer,
  // so a slow start after page load can't cut it short. Gaps are random and long so they
  // feel like a surprise. Nothing runs for people who prefer reduced motion.
  const eggTimers = useRef<{ roomba?: number; sky?: number; roombaSafety?: number; skySafety?: number }>({});
  const nextLap = useRef<() => void>(() => {});
  const nextVisit = useRef<() => void>(() => {});
  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = eggTimers.current;
    const lap = () => {
      if (document.hidden) {
        t.roomba = window.setTimeout(lap, 30_000);
        return;
      }
      setRoomba("run");
      // Safety net only: if animationend never arrives, tidy up well after it should have.
      t.roombaSafety = window.setTimeout(() => {
        setRoomba("idle");
        nextLap.current();
      }, ROOMBA_MS * 2 + 10_000);
    };
    nextLap.current = () => {
      window.clearTimeout(t.roomba);
      t.roomba = window.setTimeout(lap, rand(4, 8) * 60_000);
    };
    t.roomba = window.setTimeout(lap, rand(45, 120) * 1000);
    return () => {
      window.clearTimeout(t.roomba);
      window.clearTimeout(t.roombaSafety);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = eggTimers.current;
    const what = day ? "pigeon" : "plane";
    const visit = () => {
      if (document.hidden) {
        t.sky = window.setTimeout(visit, 30_000);
        return;
      }
      setSky(what);
      t.skySafety = window.setTimeout(() => {
        setSky("idle");
        nextVisit.current();
      }, (day ? 11_000 : 24_000) * 2 + 10_000);
    };
    nextVisit.current = () => {
      window.clearTimeout(t.sky);
      t.sky = window.setTimeout(visit, rand(3, 6) * 60_000);
    };
    setSky("idle");
    t.sky = window.setTimeout(visit, rand(30, 90) * 1000);
    return () => {
      window.clearTimeout(t.sky);
      window.clearTimeout(t.skySafety);
    };
  }, [day]);

  const onEggEnd = useCallback((e: React.AnimationEvent) => {
    const name = e.animationName;
    if (name === "study-roomba") {
      // Crumbs stay cleaned for a while, then drift back before the next lap.
      setRoomba("clean");
      window.clearTimeout(eggTimers.current.roombaSafety);
      window.clearTimeout(eggTimers.current.roomba);
      eggTimers.current.roomba = window.setTimeout(() => {
        setRoomba("idle");
        nextLap.current();
      }, 45_000);
    } else if (name === "study-plane" || name === "study-pigeon") {
      window.clearTimeout(eggTimers.current.skySafety);
      setSky("idle");
      nextVisit.current();
    }
  }, []);

  // Brighten the hovered object group inside the static SVG.
  useEffect(() => {
    const root = svgHost.current;
    if (!root) return;
    root.querySelectorAll(".obj.on").forEach((el) => el.classList.remove("on"));
    if (hover) root.querySelector(`[data-obj="${hover}"]`)?.classList.add("on");
  }, [hover]);

  // Phone: start the swipeable room centred on the desk (prototype: scrollLeft 150 at 390px).
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, 345 - el.clientWidth / 2);
  }, []);

  // Keep the page behind an open panel from scrolling.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const openPanel = useCallback((id: PanelId | "index") => {
    if (!lastTrigger.current && document.activeElement instanceof HTMLElement) {
      lastTrigger.current = document.activeElement;
    }
    setOpen(id);
  }, []);

  const closePanel = useCallback(() => {
    setOpen(null);
    const el = lastTrigger.current;
    lastTrigger.current = null;
    // Return focus to the hotspot that opened the panel.
    requestAnimationFrame(() => el?.focus());
  }, []);

  const pick = (id: SpotId, el: HTMLElement) => {
    if (id === "lamp") return setLamp((v) => !v);
    lastTrigger.current = el;
    openPanel(id);
  };

  const vars = {
    "--lamp-on": lamp ? 1 : 0,
    "--lamp-off": lamp ? 0 : 1,
    "--day-on": day ? 1 : 0,
    "--pen-bright": lamp ? 0.9 : 0.42,
  } as CSSProperties;

  const career = content.career;
  const panel = open === "index" ? INDEX_PANEL : open ? content[open] : null;

  return (
    <div
      onAnimationEnd={onEggEnd}
      className={`study-root${bloom ? " bloom" : ""}${dad ? " dad" : ""}${roomba !== "idle" ? ` roomba-${roomba}` : ""}${sky !== "idle" ? ` sky-${sky}` : ""}`}
      style={vars}
    >
      <header className="study-phonebar study-phone-only">
        <span className="name">Alex Lorton</span>
        <button
          type="button"
          className="study-bulb"
          aria-label={lamp ? "Turn the lamp off" : "Turn the lamp on"}
          aria-pressed={lamp}
          onClick={() => setLamp((v) => !v)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M10 2.5a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5V15h5v-1c0-.6.3-1.1.7-1.5A5.5 5.5 0 0 0 10 2.5z"
              fill={lamp ? "#F2C46D" : "transparent"}
              stroke="#F3ECDF"
              strokeWidth="1.4"
            />
            <path d="M8 17.5h4" stroke="#F3ECDF" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </button>
      </header>

      <div className="study-fill on" aria-hidden="true" />
      <div className="study-fill off" aria-hidden="true" />

      <div className="study-hero">
      <div className="study-strip" ref={strip}>
      <div className="study-stage">
        <div className="study-units">
          {/* Static room art: rendered once; hover/lamp/sky are driven via classes and CSS vars. */}
          <div ref={svgHost} className="study-svg-host" dangerouslySetInnerHTML={{ __html: SCENE_SVG }} />

          {/* Easter eggs: no glow or label, just a pointer on hover */}
          <button
            type="button"
            className="study-abs study-egg"
            style={box({ x: 1294, y: 98, w: 76, h: 106 })}
            aria-label="Water the plant"
            aria-pressed={bloom}
            onClick={() => setBloom((v) => !v)}
          />
          <button
            type="button"
            className="study-abs study-egg"
            style={box({ x: 418, y: 474, w: 50, h: 56 })}
            aria-label="Turn the mug around"
            aria-pressed={dad}
            onClick={() => setDad((v) => !v)}
          />

          {/* Laptop screen: live text from content.career */}
          <div className="study-laptop" aria-hidden="true">
            <div className="k">{career.kicker}</div>
            <ul>
              {career.rows.slice(0, 5).map((r, i) => (
                <li key={i}>
                  <b>{r.a}</b>
                  <span>{r.b}</span>
                </li>
              ))}
            </ul>
            <span className="pill">Download résumé</span>
          </div>

          {/* Photo overlays (kept out of the SVG so they stay swappable) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`study-abs study-pennant${hover === "buckeyes" ? " on" : ""}`}
            style={box({ x: 600, y: 90, w: 240, h: 98 })}
            src="/study/pennant.webp"
            alt=""
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="study-abs study-photo"
            style={{ ...box({ x: 1203, y: 123, w: 62, h: 72 }), objectPosition: "50% 30%" }}
            src="/study/headshot-360.jpg"
            alt=""
          />
          <div
            className="study-abs study-photo-sheen"
            style={{
              ...box({ x: 1203, y: 123, w: 62, h: 72 }),
              background:
                "linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,0) 45%),radial-gradient(circle at 30% 20%,rgba(255,200,140,.10),rgba(0,0,0,.18))",
            }}
          />
          <div className="study-abs study-photo-dim" style={box({ x: 1203, y: 123, w: 62, h: 72 })} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="study-abs study-photo"
            style={box({ x: 1278, y: 346, w: 82, h: 62 })}
            src="/study/ohio-state-photo-480.jpg"
            alt=""
          />
          <div
            className="study-abs study-photo-sheen"
            style={{
              ...box({ x: 1278, y: 346, w: 82, h: 62 }),
              background:
                "linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,0) 45%),radial-gradient(circle at 30% 20%,rgba(255,200,140,.08),rgba(0,0,0,.16))",
            }}
          />
          <div className="study-abs study-photo-dim" style={box({ x: 1278, y: 346, w: 82, h: 62 })} />

          {/* Hotspots */}
          {HOTSPOTS.map((s, i) => {
            const label = s.id === "lamp" ? (lamp ? "Lights off" : "Lights on") : s.label;
            // --i staggers the pulse so the points don't all blink in unison.
            const dot = { "--dx": s.glowDot.x - s.rect.x, "--dy": s.glowDot.y - s.rect.y, "--i": i } as CSSProperties;
            return (
              <button
                key={s.id}
                type="button"
                className="study-abs study-hot"
                style={{ ...box(s.rect), ...dot }}
                aria-label={label}
                aria-pressed={s.id === "lamp" ? lamp : undefined}
                aria-haspopup={isPanel(s.id) ? "dialog" : undefined}
                onClick={(e) => pick(s.id, e.currentTarget)}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s.id)}
                onBlur={() => setHover(null)}
              >
                <span className="study-dot" />
                <span className="study-tag" aria-hidden="true">
                  {label}
                </span>
              </button>
            );
          })}
          {/* Hidden door: the lock on the bottom filing-cabinet drawer (no glow dot). */}
          <Link className="study-abs study-hot study-lock" style={box(LOCK.rect)} href={ADMIN_URL} aria-label="Admin sign-in" />
          <a
            className="study-abs study-hot"
            style={{ ...box(VIDEO.rect), "--dx": VIDEO.glowDot!.x - VIDEO.rect.x, "--dy": VIDEO.glowDot!.y - VIDEO.rect.y } as CSSProperties}
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Watch the Ohio State play on YouTube (opens in a new tab)"
          >
            <span className="study-dot" />
            <span className="study-tag" aria-hidden="true">
              Watch on YouTube
            </span>
          </a>
        </div>
      </div>
      </div>
      <div className="study-swipe study-phone-only" aria-hidden="true">
        Swipe to look around · tap what glows
      </div>
      </div>

      <section className="study-intro" aria-label="Introduction">
        <div className="study-kicker">{content.home.kicker}</div>
        <h1>{content.home.title}</h1>
        <p>{content.home.intro}</p>
        <div className="study-intro-btns">
          <button className="study-btn study-btn-solid" onClick={() => openPanel("contact")}>
            Say hello
          </button>
          <button className="study-btn study-btn-ghost study-desk-only" aria-haspopup="dialog" onClick={() => openPanel("index")}>
            Browse as a list
          </button>
        </div>
      </section>

      <section className="study-explore study-phone-only" aria-labelledby="study-explore-h">
        <h2 id="study-explore-h">In the study</h2>
        <ExploreList content={content} onOpen={openPanel} />
      </section>

      <footer className="study-phonefoot study-phone-only">
        <span>© Alex Lorton · New York</span>
        <Link href={ADMIN_URL}>
          <svg width="14" height="16" viewBox="0 0 18 20" aria-hidden="true">
            <rect x="2" y="8" width="14" height="11" rx="2.5" fill="#B9B0A0" />
            <path d="M5 8V5.5a4 4 0 0 1 8 0V8" stroke="#B9B0A0" strokeWidth="2" fill="none" />
          </svg>
          Admin
        </Link>
      </footer>

      <div className="study-hint" role="status" aria-live="polite">
        {lamp ? "" : "Lights off. Try the lamp."}
      </div>

      {open && panel && (
        <StudyPanel
          id={open}
          content={panel}
          races={content.running?.races}
          index={open === "index" ? <ExploreList content={content} onOpen={openPanel} /> : undefined}
          day={day}
          onSetDay={setDay}
          onOpen={openPanel}
          onClose={closePanel}
        />
      )}
    </div>
  );
}
