"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { SCENE_SVG } from "./scene-svg";
import StudyPanel from "./StudyPanel";
import hotspotData from "@/content/study-hotspots.json";
import { PANEL_IDS, type PanelId, type StudyContent } from "@/lib/study/content";
import "./study.css";

type SpotId = PanelId | "lamp";
type Hotspot = (typeof hotspotData.hotspots)[number] & { id: SpotId };
const HOTSPOTS = hotspotData.hotspots as Hotspot[];
const VIDEO = hotspotData.extraHotspots.find((h) => h.id === "game-video")!;
const YOUTUBE_URL = "https://www.youtube.com/watch?v=J9yLHd52u2g";

const isPanel = (id: string): id is PanelId => (PANEL_IDS as readonly string[]).includes(id);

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
  const [open, setOpen] = useState<PanelId | null>(null);
  const [hover, setHover] = useState<SpotId | null>(null);
  const [lamp, setLamp] = useState(true);
  const [day, setDay] = useState(false);
  const svgHost = useRef<HTMLDivElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  // Sky follows the real time in New York (set after mount to avoid a hydration mismatch).
  useEffect(() => setDay(nycIsDay()), []);

  // Brighten the hovered object group inside the static SVG.
  useEffect(() => {
    const root = svgHost.current;
    if (!root) return;
    root.querySelectorAll(".obj.on").forEach((el) => el.classList.remove("on"));
    if (hover) root.querySelector(`[data-obj="${hover}"]`)?.classList.add("on");
  }, [hover]);

  const openPanel = useCallback((id: PanelId) => {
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
  const panel = open ? content[open] : null;

  return (
    <div className="study-root" style={vars}>
      <div className="study-stage">
        <div className="study-units">
          {/* Static room art: rendered once; hover/lamp/sky are driven via classes and CSS vars. */}
          <div ref={svgHost} className="study-svg-host" dangerouslySetInnerHTML={{ __html: SCENE_SVG }} />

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
            src="/study/pennant.png"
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
          {HOTSPOTS.map((s) => {
            const label = s.id === "lamp" ? (lamp ? "Lights off" : "Lights on") : s.label;
            const dot = { "--dx": s.glowDot.x - s.rect.x, "--dy": s.glowDot.y - s.rect.y } as CSSProperties;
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

      <section className="study-intro" aria-label="Introduction">
        <div className="study-kicker">{content.home.kicker}</div>
        <h1>{content.home.title}</h1>
        <p>{content.home.intro}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
          <button className="study-btn study-btn-solid" onClick={() => openPanel("contact")}>
            Say hello
          </button>
          <Link className="study-btn study-btn-ghost" href="/about">
            Browse as a list
          </Link>
        </div>
      </section>

      <div className="study-hint" role="status" aria-live="polite">
        {lamp ? "" : "Lights off. Try the lamp."}
      </div>

      {open && panel && (
        <StudyPanel
          id={open}
          content={panel}
          day={day}
          onSetDay={setDay}
          onOpen={openPanel}
          onClose={closePanel}
        />
      )}
    </div>
  );
}
