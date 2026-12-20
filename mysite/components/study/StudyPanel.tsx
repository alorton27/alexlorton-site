"use client";

import { useEffect, useId, useRef, useState } from "react";
import { panelBlocks, type PanelContent, type PanelId, type Race, type Row } from "@/lib/study/content";
import RaceChart from "./RaceChart";
import Widgets from "./Widgets";

type Props = {
  id: PanelId | "index";
  content: PanelContent;
  /** For the Browse-as-a-list pop-out: the list to show under the intro. */
  index?: React.ReactNode;
  /** All marathon finishes, for a map widget in any panel. */
  races?: Race[];
  day: boolean;
  onSetDay: (day: boolean) => void;
  onOpen: (id: PanelId) => void;
  onClose: () => void;
};

export default function StudyPanel({ id, content: c, index, races, day, onSetDay, onOpen, onClose }: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Focus the close button on open; Esc closes; Tab stays inside the sheet.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && sheetRef.current) {
        const f = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([tabindex="-1"]), textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [id, onClose]);

  const glow = { color: c.glow };
  const sections = c.sections ?? [];

  return (
    <div className="study-overlay">
      <button className="study-scrim" onClick={onClose} aria-label="Close panel" tabIndex={-1} />
      <div
        ref={sheetRef}
        key={id}
        className="study-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header>
          <span className="grab" aria-hidden="true" />
          <span className="pk" style={glow}>
            {c.kicker}
          </span>
          <button ref={closeRef} className="study-close" onClick={onClose} aria-label="Close panel">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="#F3ECDF" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="body">
          <h2 id={titleId}>{c.title}</h2>
          {c.intro && <p className="intro">{c.intro}</p>}

          {index}

          {panelBlocks(id, c).map((k) => {
            if (k === "stats")
              return (
                <div key={k} className="study-stats">
                  {c.stats.map((s, i) => (
                    <div key={i}>
                      <div className="v" style={glow}>
                        {s.v}
                      </div>
                      <div className="sk">{s.k}</div>
                    </div>
                  ))}
                </div>
              );
            if (k === "chart") return <RaceChart key={k} races={c.races ?? []} />;
            if (k === "books")
              return (
                <div key={k} className="study-sections">
                  {sections.map((sec, i) => (
                    <div key={i}>
                      <h3 style={glow}>{sec.h}</h3>
                      <Rows rows={sec.rows} />
                    </div>
                  ))}
                </div>
              );
            if (k === "list") return <Rows key={k} rows={c.rows} />;
            const w = c.widgets?.find((x) => `w:${x.id}` === k);
            return w ? <Widgets key={k} widgets={[w]} glow={c.glow} onOpen={onOpen} races={races} /> : null;
          })}

          {id === "contact" && <ContactForm />}

          {id === "about" && (
            <div className="study-sky">
              <span id={`${titleId}-sky`}>View outside</span>
              <div className="study-seg" role="group" aria-labelledby={`${titleId}-sky`}>
                <button aria-pressed={day} onClick={() => onSetDay(true)}>
                  Day
                </button>
                <button aria-pressed={!day} onClick={() => onSetDay(false)}>
                  Night
                </button>
              </div>
            </div>
          )}

          {c.cta && c.ctaUrl && <Cta label={c.cta} url={c.ctaUrl} onOpen={onOpen} />}
        </div>
      </div>
    </div>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  const shown = rows.filter((r) => !r.hidden);
  if (!shown.length) return null;
  return (
    <ul className="study-rows">
      {shown.map((r, i) => {
        const inner = (
          <>
            <span className="a">{r.a}</span>
            <span className="b">{r.b}</span>
          </>
        );
        return (
          <li key={i}>
            {r.href ? (
              <a href={r.href} {...external(r.href)}>
                {inner}
              </a>
            ) : (
              <div>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Cta({ label, url, onOpen }: { label: string; url: string; onOpen: (id: PanelId) => void }) {
  if (url.startsWith("#")) {
    return (
      <button className="study-cta" onClick={() => onOpen(url.slice(1) as PanelId)}>
        {label}
      </button>
    );
  }
  return (
    <a className="study-cta" href={url} {...external(url)}>
      {label}
    </a>
  );
}

const external = (href: string) =>
  /^https?:\/\//.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

type Status = "idle" | "sending" | "sent" | "error";

function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = Object.fromEntries(["name", "email", "message", "company"].map((k) => [k, String(fd.get(k) ?? "").trim()]));
    if (!data.name || !data.email || !data.message) {
      setStatus("error");
      setErr("Please fill in your name, email and a message.");
      return;
    }
    setStatus("sending");
    setErr("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
      } else {
        const body = await res.json().catch(() => ({}));
        setStatus("error");
        setErr(body?.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setErr("Network error. Please try again.");
    }
  }

  return (
    <form className="study-form" onSubmit={onSubmit} noValidate>
      <label>
        Name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        What’s on your mind?
        <textarea name="message" rows={5} required />
      </label>
      {/* Honeypot: hidden from people, filled by simple bots */}
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="study-cta" type="submit" disabled={status === "sending"} style={{ alignSelf: "stretch", height: 50 }}>
        {status === "sending" ? "Sending…" : "Send note"}
      </button>
      <p className="status" role="status" aria-live="polite" style={{ color: status === "error" ? "#FF9C8A" : "#8FE3B8" }}>
        {status === "sent" ? "Thanks! Your note is on its way." : status === "error" ? err : ""}
      </p>
    </form>
  );
}
