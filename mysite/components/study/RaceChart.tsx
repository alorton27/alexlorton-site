"use client";

import { useMemo, useState } from "react";
import type { Race } from "@/lib/study/content";
import "./race-chart.css";

/** Marathon finish times over the years: a dot plot, faster at the top. */

const DOT = "#EE6F3F"; // validated against the panel surface (#16130F) in dark mode
const SURFACE = "#16130F";
const W = 420;
const H = 220;
const M = { l: 44, r: 12, t: 16, b: 26 };

const toSec = (t: string) => {
  const [h, m, s] = t.split(":").map(Number);
  return h * 3600 + m * 60 + s;
};
const fmtDate = (d: string) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default function RaceChart({ races }: { races: Race[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  const data = useMemo(
    () =>
      races
        .map((r) => ({ ...r, sec: toSec(r.time), t: Date.parse(r.date + "T12:00:00Z") }))
        .filter((r) => Number.isFinite(r.sec) && Number.isFinite(r.t))
        .sort((a, b) => a.t - b.t),
    [races]
  );
  if (data.length < 2) return null;

  const best = data.reduce((a, b) => (b.sec < a.sec ? b : a));
  const y0 = Math.floor((best.sec - 120) / 600) * 600; // round down to 10 min
  const y1 = Math.ceil((Math.max(...data.map((d) => d.sec)) + 120) / 600) * 600;
  const yearA = new Date(data[0].t).getUTCFullYear();
  const yearB = new Date(data[data.length - 1].t).getUTCFullYear() + 1;
  const tA = Date.UTC(yearA, 0, 1);
  const tB = Date.UTC(yearB, 0, 1);
  const x = (t: number) => M.l + ((t - tA) / (tB - tA)) * (W - M.l - M.r);
  const y = (s: number) => M.t + ((s - y0) / (y1 - y0)) * (H - M.t - M.b); // faster = higher

  const yTicks: number[] = [];
  for (let s = y0; s <= y1; s += 600) yTicks.push(s);
  const span = yearB - yearA;
  const step = span > 16 ? 5 : span > 8 ? 4 : 2;
  const xTicks: number[] = [];
  for (let yr = Math.ceil(yearA / step) * step; yr < yearB; yr += step) xTicks.push(yr);

  const h = hover !== null ? data[hover] : null;
  const fmtTick = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;

  return (
    <figure className="study-chart">
      <figcaption>
        <span>
          Marathon finish times <span className="sub">· faster is higher</span>
        </span>
        <button type="button" className="study-chart-toggle" aria-pressed={table} onClick={() => setTable((v) => !v)}>
          {table ? "Show chart" : "Show table"}
        </button>
      </figcaption>

      {table ? (
        <div className="study-chart-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Race</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d, i) => (
                <tr key={i}>
                  <td>
                    {d.race}
                    {d.note && <span className="note"> · {d.note}</span>}
                  </td>
                  <td>{fmtDate(d.date)}</td>
                  <td className={d === best ? "pr" : undefined}>
                    {d.time}
                    {d === best && " PR"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="study-chart-plot" onMouseLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${data.length} marathon finishes from ${yearA} to ${yearB - 1}. Fastest: ${best.time} at the ${best.race}, ${fmtDate(best.date)}.`}>
            {yTicks.map((s) => (
              <g key={s}>
                <line x1={M.l} x2={W - M.r} y1={y(s)} y2={y(s)} stroke="rgba(243,236,223,.1)" strokeWidth="1" />
                <text x={M.l - 8} y={y(s)} dy="0.32em" textAnchor="end" className="tick">
                  {fmtTick(s)}
                </text>
              </g>
            ))}
            {xTicks.map((yr) => (
              <text key={yr} x={x(Date.UTC(yr, 0, 1))} y={H - 6} textAnchor="middle" className="tick">
                {yr}
              </text>
            ))}

            {data.map((d, i) => (
              <circle
                key={i}
                cx={x(d.t)}
                cy={y(d.sec)}
                r={hover === i ? 6.5 : 5}
                fill={DOT}
                stroke={SURFACE}
                strokeWidth="2"
                opacity={d.note ? 0.55 : 1}
              />
            ))}

            {/* PR label */}
            <text x={x(best.t)} y={y(best.sec) - 11} textAnchor={x(best.t) > W - 80 ? "end" : "middle"} className="pr-label">
              PR {best.time}
            </text>

            {/* Hit targets bigger than the dots, also reachable by keyboard */}
            {data.map((d, i) => (
              <circle
                key={`hit-${i}`}
                cx={x(d.t)}
                cy={y(d.sec)}
                r={11}
                fill="transparent"
                tabIndex={0}
                aria-label={`${d.race}, ${fmtDate(d.date)}: ${d.time}${d.note ? ` (${d.note})` : ""}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => setHover(i)}
                style={{ cursor: "pointer", outline: "none" }}
              />
            ))}
          </svg>
          {h && (
            <div
              className="study-chart-tip"
              style={{
                left: `${(x(h.t) / W) * 100}%`,
                top: `${(y(h.sec) / H) * 100}%`,
                transform: `translate(${x(h.t) > W * 0.65 ? "-100%" : x(h.t) < W * 0.3 ? "0" : "-50%"}, calc(-100% - 12px))`,
              }}
              aria-hidden="true"
            >
              <strong>{h.time}</strong>
              <span>{h.race}</span>
              <span>
                {fmtDate(h.date)}
                {h.note ? ` · ${h.note}` : ""}
              </span>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
