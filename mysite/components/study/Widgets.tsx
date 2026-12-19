"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PanelId, Race, Widget, WidgetButton, WidgetCard, WidgetEvent, WidgetPhoto } from "@/lib/study/content";
import { Countdown, GamedayWidget, Posts, RaceMapWidget, StravaWidget } from "./LiveWidgets";
import "./widgets.css";

/** Renders a pop-out's widgets in order. Empty widgets render nothing. */
export default function Widgets({
  widgets,
  glow,
  onOpen,
  races,
}: {
  widgets?: Widget[];
  glow: string;
  onOpen?: (id: PanelId) => void;
  /** Marathon finishes, for the map widget. */
  races?: Race[];
}) {
  if (!widgets?.length) return null;
  return (
    <>
      {widgets.map((w) => {
        let body: React.ReactNode = null;
        if (w.type === "buttons" && w.buttons.length) body = <Buttons buttons={w.buttons} onOpen={onOpen} />;
        if (w.type === "carousel" && w.photos.length) body = <Carousel photos={w.photos} label={w.title} />;
        if (w.type === "cards" && w.cards.length) body = <Cards cards={w.cards} glow={glow} />;
        if (w.type === "timeline" && w.events.length) body = <Timeline events={w.events} glow={glow} />;
        // Live widgets hide themselves when their source has nothing to show.
        if (w.type === "countdown") body = <Countdown w={w} glow={glow} />;
        if (w.type === "posts") body = <Posts w={w} />;
        if (w.type === "gameday") body = <GamedayWidget glow={glow} />;
        if (w.type === "strava") body = <StravaWidget glow={glow} />;
        if (w.type === "racemap") body = <RaceMapWidget races={races} />;
        if (!body) return null;
        return (
          <section key={w.id} className={`wg is-${w.type}`} aria-label={w.title || undefined}>
            {w.title && (
              <h3 className="wg-title" style={{ color: glow }}>
                {w.title}
              </h3>
            )}
            {body}
          </section>
        );
      })}
    </>
  );
}

const external = (href: string) => (/^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Buttons({ buttons, onOpen }: { buttons: WidgetButton[]; onOpen?: (id: PanelId) => void }) {
  return (
    <div className="wg-btns">
      {buttons.map((b, i) =>
        b.url.startsWith("#") ? (
          <button key={i} type="button" className="wg-btn" onClick={() => onOpen?.(b.url.slice(1) as PanelId)}>
            {b.label}
          </button>
        ) : (
          <a key={i} className="wg-btn" href={b.url} {...external(b.url)}>
            {b.label}
            {/^https?:/.test(b.url) && (
              <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              </svg>
            )}
          </a>
        )
      )}
    </div>
  );
}

function Carousel({ photos, label }: { photos: WidgetPhoto[]; label?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  // Keep the counter in step with swipes and scrolls.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const n = Math.max(0, Math.min(photos.length - 1, i));
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
      setAt(n);
    },
    [photos.length]
  );

  const many = photos.length > 1;
  return (
    <div
      className="wg-car"
      role="region"
      aria-roledescription="carousel"
      aria-label={label || "Photos"}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (e.preventDefault(), go(at + 1));
        if (e.key === "ArrowLeft") (e.preventDefault(), go(at - 1));
      }}
    >
      <div className="wg-car-track" ref={track} tabIndex={0} aria-label={`Photo ${at + 1} of ${photos.length}`}>
        {photos.map((p, i) => (
          <figure key={i} className="wg-car-slide" aria-roledescription="slide" aria-label={`${i + 1} of ${photos.length}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" draggable={false} />
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {many && (
        <div className="wg-car-nav">
          <button type="button" className="wg-car-arrow" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous photo">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="wg-car-dots" aria-hidden="true">
            {photos.map((_, i) => (
              <span key={i} className={i === at ? "on" : undefined} />
            ))}
          </div>
          <button type="button" className="wg-car-arrow" onClick={() => go(at + 1)} disabled={at === photos.length - 1} aria-label="Next photo">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function Cards({ cards, glow }: { cards: WidgetCard[]; glow: string }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setFlipped((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  return (
    <ul className="wg-cards">
      {cards.map((c, i) => {
        const on = flipped.has(i);
        return (
          <li key={i}>
            <button type="button" className={`wg-card${on ? " on" : ""}`} aria-pressed={on} onClick={() => toggle(i)}>
              <span className="face front" aria-hidden={on}>
                <span className="q">{c.front}</span>
                <span className="hint" style={{ color: glow }}>
                  Tap to flip
                </span>
              </span>
              <span className="face back" aria-hidden={!on}>
                <span className="a">{c.back}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Timeline({ events, glow }: { events: WidgetEvent[]; glow: string }) {
  return (
    <ol className="wg-tl" style={{ ["--tl" as string]: glow }}>
      {events.map((e, i) => (
        <li key={i}>
          <span className="d">{e.date}</span>
          <span className="dot" aria-hidden="true" />
          <span className="t">
            <b>{e.title}</b>
            {e.detail && <span>{e.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
