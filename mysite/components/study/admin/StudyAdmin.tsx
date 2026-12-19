"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import { SECTIONS, type PanelContent, type Row, type SectionId, type StudyContent } from "@/lib/study/content";
import { safeUrl } from "@/lib/study/sanitize";
import "./admin.css";

type Props = {
  initial: StudyContent;
  initialUpdatedAt: string | null;
  canSave: boolean;
  source: "database" | "seed";
};

type SaveState = { kind: "idle" | "saving" | "published" | "error"; msg?: string };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const ROWS_TITLE: Partial<Record<SectionId, string>> = {
  career: "Roles",
  education: "Details",
  lab: "Projects",
  writing: "Posts",
  running: "Running log",
};
/** Sections whose list items link somewhere (a project page, a blog post). */
const ROWS_WITH_LINKS: SectionId[] = ["lab", "writing"];

export default function StudyAdmin({ initial, initialUpdatedAt, canSave, source }: Props) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(() => clone(initial));
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [sec, setSec] = useState<SectionId>("career");
  const [mview, setMview] = useState<"list" | "edit">("list");
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [save, setSave] = useState<SaveState>({ kind: "idle" });

  const dirty = !same(draft, saved);
  const here = SECTIONS.find((s) => s.id === sec)!;

  const edit = useCallback((fn: (d: StudyContent) => void) => {
    setDraft((d) => {
      const n = clone(d);
      fn(n);
      return n;
    });
    setSave((s) => (s.kind === "saving" ? s : { kind: "idle" }));
  }, []);

  const publish = useCallback(async () => {
    if (!dirty || !canSave || save.kind === "saving") return;
    setSave({ kind: "saving" });
    try {
      const res = await fetch("/api/site-content", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: draft, baseUpdatedAt: updatedAt }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          res.status === 401
            ? "Your sign-in expired. Open the login page in a new tab, sign in, then publish again."
            : body.error || `Save failed (${res.status}).`;
        setSave({ kind: "error", msg });
        return;
      }
      setSaved(body.content);
      setDraft(clone(body.content));
      setUpdatedAt(body.updatedAt);
      setSave({ kind: "published" });
    } catch {
      setSave({ kind: "error", msg: "Network error. Your changes are still here; try again." });
    }
  }, [dirty, canSave, save.kind, draft, updatedAt]);

  const discard = () => {
    setDraft(clone(saved));
    setSave({ kind: "idle" });
  };

  // Warn before leaving with unpublished changes; Cmd/Ctrl+S publishes.
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        publish();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      window.removeEventListener("keydown", onKey);
    };
  }, [dirty, publish]);

  const status = useMemo(() => {
    if (save.kind === "saving") return { text: "Publishing…", tone: "busy" };
    if (save.kind === "error") return { text: "Not saved", tone: "bad" };
    if (dirty) return { text: "Unsaved changes", tone: "warn" };
    if (save.kind === "published") return { text: "Published to the study", tone: "ok" };
    return { text: "Up to date", tone: "ok" };
  }, [save.kind, dirty]);

  const pick = (id: SectionId) => {
    setSec(id);
    setMview("edit");
    setTab("edit");
    window.scrollTo(0, 0);
  };

  const Status = ({ className = "" }: { className?: string }) => (
    <span className={`adm-status ${className}`} data-tone={status.tone}>
      <i aria-hidden="true" />
      {status.text}
    </span>
  );

  const actions = (
    <>
      <button type="button" className="adm-btn adm-btn-ghost" onClick={discard} disabled={!dirty || save.kind === "saving"}>
        Discard
      </button>
      <button
        type="button"
        className="adm-btn adm-btn-solid"
        onClick={publish}
        disabled={!dirty || !canSave || save.kind === "saving"}
        title={canSave ? "Save and publish (⌘S)" : "Saving is off until Supabase is connected"}
      >
        {save.kind === "saving" ? "Publishing…" : "Save and publish"}
      </button>
    </>
  );

  return (
    <div className="adm" data-mview={mview} data-tab={tab}>
      <aside className="adm-side">
        <div className="adm-brand">
          <div>
            <span className="k">alexlorton.com</span>
            <span className="t">Study admin</span>
          </div>
          <Status className="adm-phone" />
        </div>
        <p className="adm-pick adm-phone">Pick what to edit. Everything you change goes live when you publish.</p>
        <nav aria-label="Sections">
          {SECTIONS.map((s) => {
            const changed = !same(draft[s.id], saved[s.id]);
            return (
              <button
                key={s.id}
                type="button"
                aria-current={s.id === sec ? "page" : undefined}
                onClick={() => pick(s.id)}
              >
                <span className="txt">
                  <span className="l">{s.label}</span>
                  <span className="w">{s.where}</span>
                </span>
                <span className={`dot${changed ? " on" : ""}`} aria-label={changed ? "Unsaved changes" : undefined} />
                <svg className="chev adm-phone" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M6 3l5 5-5 5" stroke="#9A958B" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            );
          })}
        </nav>
        <div className="adm-side-foot">
          <a className="adm-btn adm-btn-side" href="/" target="_blank" rel="noopener">
            View the study
          </a>
          <button type="button" className="adm-btn adm-btn-link" onClick={() => signOut({ callbackUrl: "/" })}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-back adm-phone" aria-label="Back to sections" onClick={() => setMview("list")}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M11 3L5 9l6 6" stroke="#16161A" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="adm-title">
            <span className="where">Opens from · {here.where}</span>
            <h1>{here.label}</h1>
          </div>
          <div className="adm-actions adm-desk">
            <Status />
            {actions}
          </div>
          <div className="adm-tabs adm-phone" role="group" aria-label="Edit or preview">
            <button type="button" aria-pressed={tab === "edit"} onClick={() => setTab("edit")}>
              Edit
            </button>
            <button type="button" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>
              Preview
            </button>
          </div>
        </header>

        {(!canSave || source === "seed" || save.kind === "error") && (
          <div className="adm-banners">
            {!canSave && (
              <p className="adm-banner">
                <b>Saving is off.</b> Supabase isn’t connected to this deployment yet, so you can try edits here but
                can’t publish them. The site is showing the built-in starting content.
              </p>
            )}
            {canSave && source === "seed" && (
              <p className="adm-banner">
                <b>No saved content yet.</b> You’re editing the built-in starting content. Your first publish saves it to
                the database.
              </p>
            )}
            {save.kind === "error" && (
              <p className="adm-banner adm-banner-bad" role="alert">
                {save.msg}
              </p>
            )}
          </div>
        )}

        <div className="adm-body">
          <div className="adm-form">
            <Editor id={sec} draft={draft} edit={edit} />
          </div>
          <div className="adm-preview" aria-label="Live preview">
            <span className="cap">Live preview</span>
            <Preview id={sec} draft={draft} />
          </div>
        </div>
      </main>

      <div className={`adm-pubbar adm-phone${dirty || mview === "edit" ? " show" : ""}`}>
        {mview === "edit" && <Status />}
        <div className="row">{actions}</div>
      </div>

      <span className="adm-sr" role="status" aria-live="polite">
        {save.kind === "published" ? "Published. The study is updated." : ""}
      </span>
    </div>
  );
}

/* ───────────── Editor ───────────── */

function Editor({ id, draft, edit }: { id: SectionId; draft: StudyContent; edit: (fn: (d: StudyContent) => void) => void }) {
  const isHome = id === "home";
  const isContact = id === "contact";
  const isBooks = id === "books";
  const c = draft[id] as Partial<PanelContent>;
  const setP = (fn: (p: PanelContent) => void) => edit((d) => fn(d[id as Exclude<SectionId, "home">]));
  const setText = (k: "kicker" | "title" | "intro") => (v: string) =>
    edit((d) => {
      (d[id] as Record<string, unknown>)[k] = v;
    });

  return (
    <>
      <Card title="Text" help={isHome ? "The card in the lower-left corner of the study." : "What the pop-out says when someone clicks this in the study."}>
        <Field label={isHome ? "Small label" : "Heading"} value={c.kicker ?? ""} onChange={setText("kicker")} maxLength={120} />
        <Field label="Title" value={c.title ?? ""} onChange={setText("title")} serif maxLength={200} />
        <Field label="Intro" value={c.intro ?? ""} onChange={setText("intro")} multiline maxLength={2000} />
      </Card>

      {!isHome && !isContact && (
        <Card title="Highlights" help="The big numbers at the top of the pop-out. Two fit best.">
          {(c.stats ?? []).map((s, i) => (
            <div className="adm-line" key={i}>
              <input
                className="adm-in serif v"
                aria-label={`Highlight ${i + 1} value`}
                placeholder="Value"
                value={s.v}
                maxLength={40}
                onChange={(e) => setP((p) => void (p.stats[i].v = e.target.value))}
              />
              <input
                className="adm-in"
                aria-label={`Highlight ${i + 1} label`}
                placeholder="Label"
                value={s.k}
                maxLength={120}
                onChange={(e) => setP((p) => void (p.stats[i].k = e.target.value))}
              />
              <IconBtn kind="del" label={`Remove highlight ${i + 1}`} onClick={() => setP((p) => void p.stats.splice(i, 1))} />
            </div>
          ))}
          <button type="button" className="adm-add" onClick={() => setP((p) => void p.stats.push({ v: "", k: "" }))}>
            + Add highlight
          </button>
        </Card>
      )}

      {!isHome && !isContact && !isBooks && (
        <Card title={ROWS_TITLE[id] ?? "List"} help="Shown as a list in the pop-out. Use the arrows to reorder.">
          <RowsEditor
            rows={c.rows ?? []}
            labels={["Name", "Detail"]}
            withLink={ROWS_WITH_LINKS.includes(id)}
            onChange={(rows) => setP((p) => void (p.rows = rows))}
            addLabel="+ Add item"
          />
        </Card>
      )}

      {isBooks &&
        (c.sections ?? []).map((s, si) => (
          <Card key={si} title={`Book list ${si + 1}`}>
            <Field
              label="List name"
              value={s.h}
              maxLength={120}
              onChange={(v) => setP((p) => void (p.sections![si].h = v))}
            />
            <RowsEditor
              rows={s.rows}
              labels={["Title", "Author"]}
              onChange={(rows) => setP((p) => void (p.sections![si].rows = rows))}
              addLabel="+ Add book"
            />
          </Card>
        ))}

      {!isHome && !isContact && (
        <Card title="Button" help="Leave the label empty to hide the button.">
          <div className="adm-pair">
            <Field label="Label" value={c.cta ?? ""} maxLength={120} onChange={(v) => setP((p) => void (p.cta = v))} />
            <LinkField label="Link" value={c.ctaUrl ?? ""} onChange={(v) => setP((p) => void (p.ctaUrl = v))} />
          </div>
          {c.cta && !c.ctaUrl && <p className="adm-note">The button stays hidden until it has a link.</p>}
        </Card>
      )}
    </>
  );
}

function RowsEditor({
  rows,
  labels,
  withLink = false,
  onChange,
  addLabel,
}: {
  rows: Row[];
  labels: [string, string];
  withLink?: boolean;
  onChange: (rows: Row[]) => void;
  addLabel: string;
}) {
  const set = (i: number, patch: Partial<Row>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const n = rows.slice();
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <>
      {rows.map((r, i) => (
        <div className={`adm-row${withLink ? " link" : ""}`} key={i}>
          <span className="n">{i + 1}</span>
          <input
            className="adm-in a"
            aria-label={`${labels[0]} ${i + 1}`}
            placeholder={labels[0]}
            value={r.a}
            maxLength={300}
            onChange={(e) => set(i, { a: e.target.value })}
          />
          <input
            className="adm-in b"
            aria-label={`${labels[1]} ${i + 1}`}
            placeholder={labels[1]}
            value={r.b}
            maxLength={300}
            onChange={(e) => set(i, { b: e.target.value })}
          />
          {withLink && (
            <input
              className={`adm-in h${r.href && !safeUrl(r.href) ? " bad" : ""}`}
              aria-label={`Link ${i + 1}`}
              placeholder="Link (optional)"
              value={r.href ?? ""}
              maxLength={500}
              onChange={(e) => set(i, { href: e.target.value || undefined })}
            />
          )}
          <span className="btns">
            <IconBtn kind="up" label={`Move ${labels[0].toLowerCase()} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} />
            <IconBtn kind="down" label={`Move ${labels[0].toLowerCase()} ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)} />
            <IconBtn kind="del" label={`Remove ${labels[0].toLowerCase()} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))} />
          </span>
        </div>
      ))}
      <button type="button" className="adm-add" onClick={() => onChange([...rows, { a: "", b: "" }])}>
        {addLabel}
      </button>
    </>
  );
}

function Card({ title, help, children }: { title: string; help?: string; children: React.ReactNode }) {
  return (
    <section className="adm-card">
      <div className="hd">
        <h2>{title}</h2>
        {help && <p>{help}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline,
  serif,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  serif?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="adm-field">
      {label}
      {multiline ? (
        <textarea className="adm-in" rows={4} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={`adm-in${serif ? " serif" : ""}`} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function LinkField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const bad = Boolean(value) && !safeUrl(value);
  return (
    <label className="adm-field grow">
      {label}
      <input
        className={`adm-in${bad ? " bad" : ""}`}
        placeholder="https://…, /page or #contact"
        value={value}
        maxLength={500}
        aria-invalid={bad}
        onChange={(e) => onChange(e.target.value)}
      />
      {bad && <span className="adm-err">Use a full https:// address, a site path like /blog, or #contact.</span>}
    </label>
  );
}

function IconBtn({ kind, label, onClick, disabled }: { kind: "up" | "down" | "del"; label: string; onClick: () => void; disabled?: boolean }) {
  const d = { up: "M3 9l4-4 4 4", down: "M3 5l4 4 4-4", del: "M2.5 4h9M5.5 4V2.5h3V4M4 4l.6 7.5h4.8L10 4" }[kind];
  return (
    <button type="button" className={`adm-icon ${kind}`} aria-label={label} onClick={onClick} disabled={disabled}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d={d} stroke={kind === "del" ? "#9A4A3A" : "#45433D"} strokeWidth={kind === "del" ? 1.5 : 1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/* ───────────── Preview ───────────── */

function Preview({ id, draft }: { id: SectionId; draft: StudyContent }) {
  if (id === "home") {
    const h = draft.home;
    return (
      <div className="pv-home">
        <span className="k">{h.kicker}</span>
        <span className="t">{h.title}</span>
        <span className="i">{h.intro}</span>
        <span className="btns">
          <span className="solid">Say hello</span>
          <span className="ghost">Browse as a list</span>
        </span>
      </div>
    );
  }
  const c = draft[id];
  const glow = { color: c.glow };
  return (
    <div className="pv-panel">
      <span className="k" style={glow}>
        {c.kicker}
      </span>
      <span className="t">{c.title}</span>
      {c.intro && <span className="i">{c.intro}</span>}
      {c.stats.length > 0 && (
        <div className="stats">
          {c.stats.map((s, i) => (
            <div key={i}>
              <div className="v" style={glow}>
                {s.v}
              </div>
              <div className="sk">{s.k}</div>
            </div>
          ))}
        </div>
      )}
      {id === "contact" && (
        <div className="form" aria-hidden="true">
          <div />
          <div />
          <div className="ta" />
        </div>
      )}
      {(c.sections ?? []).map((s, i) => (
        <div key={i} className="sec">
          <span className="h" style={glow}>
            {s.h}
          </span>
          {s.rows.map((r, j) => (
            <div className="r serif" key={j}>
              <span>{r.a}</span>
              <span>{r.b}</span>
            </div>
          ))}
        </div>
      ))}
      {c.rows.length > 0 && (
        <div>
          {c.rows.map((r, i) => (
            <div className="r" key={i}>
              <span>{r.a}</span>
              <span>{r.b}</span>
            </div>
          ))}
        </div>
      )}
      {c.cta && c.ctaUrl && <span className="cta">{c.cta}</span>}
    </div>
  );
}
