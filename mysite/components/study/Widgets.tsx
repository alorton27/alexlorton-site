"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PanelId, Race, Widget, WidgetButton, WidgetCard, WidgetEvent, WidgetPhoto, WidgetQuote } from "@/lib/study/content";
import { Countdown, GamedayWidget, Posts, RaceMapWidget, StravaWidget } from "./LiveWidgets";
import TravelMap from "./TravelMap";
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
        if (w.type === "quotes" && w.quotes.length) body = <Quotes quotes={w.quotes} glow={glow} />;
        if (w.type === "travelmap" && w.places.length) body = <TravelMap places={w.places} glow={glow} />;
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

/** A deck: one card on top, the rest stacked behind. Tap flips; the arrows deal the next or previous card. */
function Cards({ cards, glow }: { cards: WidgetCard[]; glow: string }) {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [dir, setDir] = useState<1 | -1>(1);
  // Keep the deck in step when cards are added or removed (e.g. in the admin preview).
  useEffect(() => {
    setOrder(cards.map((_, i) => i));
    setAt((a) => Math.min(a, Math.max(0, cards.length - 1)));
  }, [cards]);
  const n = order.length;
  const card = cards[order[at]] ?? cards[0];
  const go = (d: 1 | -1) => {
    if (n < 2) return;
    setDir(d);
    setOn(false);
    setAt((a) => (a + d + n) % n);
  };
  const shuffle = () => {
    const o = order.slice();
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
    setOrder(o);
    setAt(0);
    setOn(false);
    setDir(1);
  };
  if (!card) return null;
  const behind = Math.min(2, n - 1);
  return (
    <div
      className="wg-deck"
      style={{ ["--deck" as string]: glow }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (e.preventDefault(), go(1));
        if (e.key === "ArrowLeft") (e.preventDefault(), go(-1));
      }}
    >
      <div className="wg-deck-stack" data-behind={behind}>
        {Array.from({ length: behind }, (_, i) => (
          <span key={i} className={`wg-deck-under u${i + 1}`} aria-hidden="true" />
        ))}
        <button
          type="button"
          key={`${order[at]}-${at}`}
          className={`wg-card${on ? " on" : ""} deal-${dir}`}
          aria-pressed={on}
          aria-label={on ? `Answer: ${card.back}. Tap to see the question again.` : `${card.front} Tap to reveal the answer.`}
          onClick={() => setOn((v) => !v)}
        >
          <span className="face front" aria-hidden="true">
            <span className="q">{card.front}</span>
            <span className="hint" style={{ color: glow }}>
              Tap to flip
            </span>
          </span>
          <span className="face back" aria-hidden="true">
            <span className="a">{card.back}</span>
          </span>
        </button>
      </div>
      {n > 1 && (
        <div className="wg-deck-ctl">
          <button type="button" className="wg-car-arrow" aria-label="Previous card" onClick={() => go(-1)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="count" aria-live="polite">
            {at + 1} of {n}
          </span>
          <button type="button" className="wg-car-arrow" aria-label="Next card" onClick={() => go(1)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {n > 2 && (
            <button type="button" className="wg-deck-shuffle" onClick={shuffle}>
              Shuffle
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** A deck of quote cards: one on top, the rest stacked behind. Arrows, swipe or ← → to move through. */
function Quotes({ quotes, glow }: { quotes: WidgetQuote[]; glow: string }) {
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const touch = useRef<number | null>(null);
  useEffect(() => setAt((a) => Math.min(a, Math.max(0, quotes.length - 1))), [quotes]);
  const n = quotes.length;
  const q = quotes[at] ?? quotes[0];
  const go = (d: 1 | -1) => {
    if (n < 2) return;
    setDir(d);
    setAt((a) => (a + d + n) % n);
  };
  if (!q) return null;
  const behind = Math.min(2, n - 1);
  return (
    <div
      className="wg-deck wg-quotes"
      role="group"
      aria-roledescription="carousel"
      aria-label="Quotes"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") (e.preventDefault(), go(1));
        if (e.key === "ArrowLeft") (e.preventDefault(), go(-1));
      }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="wg-deck-stack" data-behind={behind}>
        {Array.from({ length: behind }, (_, i) => (
          <span key={i} className={`wg-deck-under u${i + 1}`} aria-hidden="true" />
        ))}
        <figure key={at} className={`wg-quote deal-${dir}`} tabIndex={0} aria-label={`Quote ${at + 1} of ${n}`}>
          <span className="mark" style={{ color: glow }} aria-hidden="true">
            “
          </span>
          <blockquote>{q.text}</blockquote>
          {q.by && <figcaption>— {q.by}</figcaption>}
        </figure>
      </div>
      {n > 1 && (
        <div className="wg-deck-ctl">
          <button type="button" className="wg-car-arrow" aria-label="Previous quote" onClick={() => go(-1)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="count" aria-live="polite">
            {at + 1} of {n}
          </span>
          <button type="button" className="wg-car-arrow" aria-label="Next quote" onClick={() => go(1)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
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
