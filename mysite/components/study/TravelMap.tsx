"use client";

import { useEffect, useMemo, useState } from "react";
import { loadWorldMap, matchPlaces, type WorldMap } from "@/lib/study/travel";

type View = "world" | "europe" | "caribbean";
const VIEWS: { id: View; label: string }[] = [
  { id: "world", label: "World" },
  { id: "europe", label: "Europe" },
  { id: "caribbean", label: "Caribbean" },
];
/** Shapes smaller than this (map units², world view) also get a dot so they can be seen and hovered. */
const TINY = 14;

type Spot = { key: string; name: string; entries: string[]; x: number; y: number };

export default function TravelMap({ places, glow }: { places: string[]; glow: string }) {
  const [map, setMap] = useState<WorldMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>("world");
  const [hover, setHover] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    let live = true;
    loadWorldMap().then(
      (m) => live && setMap(m),
      () => live && setFailed(true)
    );
    return () => {
      live = false;
    };
  }, []);

  const match = useMemo(() => (map ? matchPlaces(places, map) : null), [map, places]);

  // Everything that can be hovered: visited shapes (at their centre) and dots.
  const spots = useMemo(() => {
    if (!map || !match) return [] as (Spot & { dot: boolean })[];
    const out: (Spot & { dot: boolean })[] = [];
    for (const [i, entries] of match.shapes) {
      const c = map.countries[i];
      out.push({ key: `s${i}`, name: c.n, entries, x: c.c[0], y: c.c[1], dot: c.a < TINY });
    }
    for (const [i, entries] of match.dots) {
      const d = map.dots[i];
      out.push({ key: `d${i}`, name: d.n, entries, x: d.c[0], y: d.c[1], dot: true });
    }
    return out;
  }, [map, match]);

  if (failed) return null;
  const count = places.length - (match?.unmatched.length ?? 0);
  const box = map?.views[view] ?? [0, 0, 800, 354];
  const k = box[2] / 800; // map units per world-view unit, so dots keep their on-screen size
  // A small country gets a dot only where its shape would be too small to see (the world view).
  const showDot = (s: Spot & { dot: boolean }) => s.dot && (view === "world" || s.key.startsWith("d"));
  const h = hover ? spots.find((s) => s.key === hover) ?? null : null;
  const inView = (s: Spot) => s.x >= box[0] && s.x <= box[0] + box[2] && s.y >= box[1] && s.y <= box[1] + box[3];

  return (
    <figure className="wg-travel" style={{ ["--visit" as string]: glow }}>
      <div className="tabs" role="group" aria-label="Map view">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => { setView(v.id); setHover(null); }}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="frame" style={{ aspectRatio: `${box[2]} / ${box[3]}` }}>
        {!map ? (
          <div className="skel" aria-label="Loading map" />
        ) : (
          <svg viewBox={box.join(" ")} role="img" aria-label={`World map with ${count} visited countries and territories highlighted`}>
            {map.countries.map((c, i) => {
              const on = match!.shapes.has(i);
              return (
                <path
                  key={i}
                  d={c.d}
                  className={on ? `land on${hover === `s${i}` ? " hot" : ""}` : "land"}
                  onMouseEnter={on ? () => setHover(`s${i}`) : undefined}
                  onMouseLeave={on ? () => setHover(null) : undefined}
                />
              );
            })}
            {spots.map((s) =>
              !showDot(s) || !inView(s) ? null : (
                <g key={s.key}>
                  <circle cx={s.x} cy={s.y} r={5.5 * k} className={`dot${hover === s.key ? " hot" : ""}`} />
                  <circle cx={s.x} cy={s.y} r={14 * k} className="hit" onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(null)} />
                </g>
              )
            )}
            {/* Keyboard: one focus stop per visited place in this view */}
            {spots.filter(inView).map((s) => (
              <circle
                key={`f${s.key}`}
                cx={s.x}
                cy={s.y}
                r={9 * k}
                className="focus"
                tabIndex={0}
                aria-label={tipText(s)}
                onFocus={() => setHover(s.key)}
                onBlur={() => setHover(null)}
              />
            ))}
          </svg>
        )}
        {h && inView(h) && (
          <span
            className={`tip${(h.x - box[0]) / box[2] > 0.72 ? " r" : (h.x - box[0]) / box[2] < 0.28 ? " l" : ""}`}
            role="status"
            style={{ left: `${((h.x - box[0]) / box[2]) * 100}%`, top: `${((h.y - box[1]) / box[3]) * 100}%` }}
          >
            <b>{h.entries.length === 1 ? h.entries[0] : h.name}</b>
            {h.entries.length > 1 && <span>{h.entries.join(", ")}</span>}
          </span>
        )}
      </div>
      <figcaption>
        <span>
          <b style={{ color: glow }}>{count}</b> countries and territories
        </span>
        <button type="button" className="lst" aria-expanded={showList} onClick={() => setShowList((v) => !v)}>
          {showList ? "Hide list" : "Show list"}
        </button>
      </figcaption>
      {showList && (
        <ul className="list">
          {places.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}

function tipText(s: Spot) {
  return s.entries.length > 1 ? `${s.name}: ${s.entries.join(", ")}` : s.entries[0];
}
