"use client";

/** Small shared admin controls. */

export function IconBtn({ kind, label, onClick, disabled }: { kind: "up" | "down" | "del"; label: string; onClick: () => void; disabled?: boolean }) {
  const d = { up: "M3 9l4-4 4 4", down: "M3 5l4 4 4-4", del: "M2.5 4h9M5.5 4V2.5h3V4M4 4l.6 7.5h4.8L10 4" }[kind];
  return (
    <button type="button" className={`adm-icon ${kind}`} aria-label={label} onClick={onClick} disabled={disabled}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d={d} stroke={kind === "del" ? "#9A4A3A" : "#45433D"} strokeWidth={kind === "del" ? 1.5 : 1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
