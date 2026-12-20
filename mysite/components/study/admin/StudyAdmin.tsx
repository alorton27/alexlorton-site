"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import { SECTIONS, panelBlocks, type PanelContent, type Race, type Row, type SectionId, type StudyContent } from "@/lib/study/content";
import RaceChart from "../RaceChart";
import { safeUrl } from "@/lib/study/sanitize";
import { IconBtn } from "./ui";
import WidgetsEditor, { LABEL as WIDGET_LABEL } from "./WidgetsEditor";
import Widgets from "../Widgets";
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

  const [notice, setNotice] = useState<{ text: string; bad?: boolean } | null>(null);
  // Coming back from Strava's sign-in: say how it went, then tidy the address bar.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("strava");
    if (!q) return;
    const msgs: Record<string, { text: string; bad?: boolean }> = {
      connected: { text: "Strava is connected. Your latest public run will show wherever you’ve added a Latest run widget. You can close this tab." },
      cancelled: { text: "Strava wasn’t connected: access was declined.", bad: true },
      scope: { text: "Strava wasn’t connected: please leave “View data about your activities” ticked.", bad: true },
      "not-configured": { text: "Strava isn’t set up yet: add STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET in Vercel, then redeploy.", bad: true },
      error: { text: "Strava wasn’t connected: something went wrong. Try again.", bad: true },
    };
    setNotice(msgs[q] ?? msgs.error);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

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
      {notice && (
        <div className={`adm-notice${notice.bad ? " bad" : ""}`} role="status">
          <span>{notice.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>
            ×
          </button>
        </div>
      )}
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

      {!isHome && <OrderCard id={id} c={c as PanelContent} setP={setP} />}

      {!isHome && !isContact && (
        <Card title="Highlights" help="The big numbers in the pop-out. Two fit best.">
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
              <IconBtn kind="up" label={`Move highlight ${i + 1} up`} disabled={i === 0} onClick={() => setP((p) => void swap(p.stats, i, i - 1))} />
              <IconBtn kind="down" label={`Move highlight ${i + 1} down`} disabled={i === (c.stats ?? []).length - 1} onClick={() => setP((p) => void swap(p.stats, i, i + 1))} />
              <IconBtn kind="del" label={`Remove highlight ${i + 1}`} onClick={() => setP((p) => void p.stats.splice(i, 1))} />
            </div>
          ))}
          <button type="button" className="adm-add" onClick={() => setP((p) => void p.stats.push({ v: "", k: "" }))}>
            + Add highlight
          </button>
        </Card>
      )}

      {!isHome && !isContact && !isBooks && (
        <Card
          title={ROWS_TITLE[id] ?? "List"}
          help={
            id === "lab"
              ? "Each project’s page is live only while it’s Shown. Hidden projects disappear from the study and their pages show “not found” to visitors; you still see them while signed in."
              : "Shown as a list in the pop-out. Use the arrows to reorder."
          }
        >
          <RowsEditor
            rows={c.rows ?? []}
            labels={["Name", "Detail"]}
            withLink={ROWS_WITH_LINKS.includes(id)}
            withToggle={id === "lab"}
            onChange={(rows) => setP((p) => void (p.rows = rows))}
            addLabel="+ Add item"
          />
        </Card>
      )}

      {!isHome && (
        <Card title="Widgets" help="Extra blocks for the pop-out. Place them with the Order card; live widgets update themselves.">
          <WidgetsEditor widgets={c.widgets ?? []} races={draft.running?.races} onChange={(ws) => setP((p) => void (p.widgets = ws))} />
        </Card>
      )}

      {id === "running" && (
        <Card title="Marathon history" help="Plotted as a chart in the Running pop-out, with a table view. Date as YYYY-MM-DD, time as h:mm:ss. Races with a note are drawn fainter (for example, a race you paced).">
          <RacesEditor races={c.races ?? []} onChange={(races) => setP((p) => void (p.races = races))} />
        </Card>
      )}

      {isBooks &&
        (c.sections ?? []).map((s, si) => (
          <Card key={si} title={`Book list ${si + 1}`}>
            <div className="adm-move">
              <IconBtn kind="up" label={`Move book list ${si + 1} up`} disabled={si === 0} onClick={() => setP((p) => void swap(p.sections!, si, si - 1))} />
              <IconBtn kind="down" label={`Move book list ${si + 1} down`} disabled={si === (c.sections ?? []).length - 1} onClick={() => setP((p) => void swap(p.sections!, si, si + 1))} />
            </div>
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

function swap<T>(a: T[], i: number, j: number) {
  if (j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]];
}

/** Lists the pop-out's blocks top to bottom so they can be moved around. The title, intro and button stay put. */
function OrderCard({ id, c, setP }: { id: SectionId; c: PanelContent; setP: (fn: (p: PanelContent) => void) => void }) {
  const keys = panelBlocks(id, c);
  if (keys.length < 2) return null;
  const name = (k: string) => {
    if (k === "stats") return { t: "Highlights", d: c.stats.map((s) => s.v).filter(Boolean).join(" · ") };
    if (k === "chart") return { t: "Marathon chart", d: `${c.races?.length ?? 0} races` };
    if (k === "books") return { t: "Book lists", d: (c.sections ?? []).map((s) => s.h).join(" · ") };
    if (k === "list") return { t: ROWS_TITLE[id] ?? "List", d: `${c.rows.filter((r) => !r.hidden).length} items` };
    const w = c.widgets?.find((x) => `w:${x.id}` === k);
    return { t: w ? WIDGET_LABEL[w.type] : "Widget", d: w?.title ?? "" };
  };
  const move = (i: number, d: -1 | 1) =>
    setP((p) => {
      const order = panelBlocks(id, p);
      swap(order, i, i + d);
      p.layout = order;
    });
  return (
    <Card title="Order" help="Top to bottom, as the pop-out shows them. The title and intro stay first and the button last.">
      <ol className="adm-order">
        {keys.map((k, i) => {
          const n = name(k);
          return (
            <li key={k}>
              <span className="n">{i + 1}</span>
              <span className="t">
                <b>{n.t}</b>
                {n.d && <span>{n.d}</span>}
              </span>
              <IconBtn kind="up" label={`Move ${n.t.toLowerCase()} up`} disabled={i === 0} onClick={() => move(i, -1)} />
              <IconBtn kind="down" label={`Move ${n.t.toLowerCase()} down`} disabled={i === keys.length - 1} onClick={() => move(i, 1)} />
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function RowsEditor({
  rows,
  labels,
  withLink = false,
  withToggle = false,
  onChange,
  addLabel,
}: {
  rows: Row[];
  labels: [string, string];
  withLink?: boolean;
  withToggle?: boolean;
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
        <div className={`adm-row${withLink ? " link" : ""}${r.hidden ? " off" : ""}`} key={i}>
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
          {withToggle && (
            <button
              type="button"
              role="switch"
              aria-checked={!r.hidden}
              aria-label={`${r.a || `Item ${i + 1}`}: visible`}
              className="adm-switch"
              onClick={() => set(i, { hidden: r.hidden ? undefined : true })}
            >
              <span className="track" aria-hidden="true">
                <span className="knob" />
              </span>
              {r.hidden ? "Hidden" : "Shown"}
            </button>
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

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{1,2}:\d{2}:\d{2}$/;

function RacesEditor({ races, onChange }: { races: Race[]; onChange: (races: Race[]) => void }) {
  const set = (i: number, patch: Partial<Race>) => onChange(races.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  // Newest first is easiest to edit; the chart sorts by date itself.
  const order = races.map((r, i) => i).sort((a, b) => (races[b].date || "9999").localeCompare(races[a].date || "9999"));
  return (
    <>
      <div className="adm-races">
        {order.map((i) => {
          const r = races[i];
          return (
            <div className="adm-row race" key={i}>
              <input className="adm-in a" aria-label={`Race ${i + 1} name`} placeholder="Race" value={r.race} maxLength={120} onChange={(e) => set(i, { race: e.target.value })} />
              <input
                className={`adm-in d${r.date && !DATE_RE.test(r.date) ? " bad" : ""}`}
                type="date"
                aria-label={`Race ${i + 1} date`}
                value={r.date}
                onChange={(e) => set(i, { date: e.target.value })}
              />
              <input
                className={`adm-in t${r.time && !TIME_RE.test(r.time) ? " bad" : ""}`}
                aria-label={`Race ${i + 1} finish time`}
                placeholder="2:45:00"
                inputMode="numeric"
                value={r.time}
                maxLength={8}
                onChange={(e) => set(i, { time: e.target.value })}
              />
              <input className="adm-in nt" aria-label={`Race ${i + 1} note`} placeholder="Note (optional)" value={r.note ?? ""} maxLength={80} onChange={(e) => set(i, { note: e.target.value || undefined })} />
              <span className="btns">
                <IconBtn kind="del" label={`Remove race ${i + 1}`} onClick={() => onChange(races.filter((_, j) => j !== i))} />
              </span>
            </div>
          );
        })}
      </div>
      <button type="button" className="adm-add" onClick={() => onChange([{ race: "", date: "", time: "" }, ...races])}>
        + Add race
      </button>
      {races.some((r) => !DATE_RE.test(r.date) || !TIME_RE.test(r.time)) && (
        <p className="adm-note">Races without a valid date and time are left out when you publish.</p>
      )}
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
      {id === "contact" && (
        <div className="form" aria-hidden="true">
          <div />
          <div />
          <div className="ta" />
        </div>
      )}
      {panelBlocks(id, c).map((k) => {
        if (k === "stats")
          return (
            <div key={k} className="stats">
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
          return (c.sections ?? []).map((s, i) => (
            <div key={`${k}-${i}`} className="sec">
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
          ));
        if (k === "list")
          return (
            <div key={k}>
              {c.rows.filter((r) => !r.hidden).map((r, i) => (
                <div className="r" key={i}>
                  <span>{r.a}</span>
                  <span>{r.b}</span>
                </div>
              ))}
            </div>
          );
        const w = c.widgets?.find((x) => `w:${x.id}` === k);
        return w ? <Widgets key={k} widgets={[w]} glow={c.glow} races={draft.running?.races} /> : null;
      })}
      {c.cta && c.ctaUrl && <span className="cta">{c.cta}</span>}
    </div>
  );
}
