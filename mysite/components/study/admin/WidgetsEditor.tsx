"use client";

import { useEffect, useState } from "react";
import { LIVE_WIDGETS, WIDGET_TYPES, type Race, type Widget, type WidgetType } from "@/lib/study/content";
import { buildRaceMap } from "@/lib/study/racemap";
import { loadWorldMap, matchPlaces, type WorldMap } from "@/lib/study/travel";
import { safeUrl } from "@/lib/study/sanitize";
import { IconBtn } from "./ui";

const MAX_WIDGETS = 12;

const newId = () => Math.random().toString(36).slice(2, 10);
const move = <T,>(arr: T[], i: number, dir: -1 | 1): T[] => {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const n = arr.slice();
  [n[i], n[j]] = [n[j], n[i]];
  return n;
};
const without = <T,>(arr: T[], i: number) => arr.filter((_, j) => j !== i);
const patch = <T,>(arr: T[], i: number, p: Partial<T>) => arr.map((x, j) => (j === i ? { ...x, ...p } : x));

function blank(type: WidgetType): Widget {
  const id = newId();
  switch (type) {
    case "buttons":
      return { id, type, buttons: [{ label: "", url: "" }] };
    case "carousel":
      return { id, type, photos: [] };
    case "cards":
      return { id, type, cards: [{ front: "", back: "" }] };
    case "timeline":
      return { id, type, events: [{ date: "", title: "" }] };
    case "quotes":
      return { id, type, quotes: [{ text: "", by: "" }] };
    case "travelmap":
      return { id, type, places: [] };
    case "countdown":
      return { id, type, label: "", date: "" };
    case "posts":
      return { id, type, count: 3 };
    case "gameday":
    case "strava":
    case "racemap":
      return { id, type };
  }
}

export const LABEL = Object.fromEntries(WIDGET_TYPES.map((t) => [t.type, t.label])) as Record<WidgetType, string>;

export default function WidgetsEditor({ widgets, onChange, races }: { widgets: Widget[]; onChange: (w: Widget[]) => void; races?: Race[] }) {
  const set = (i: number, w: Widget) => onChange(widgets.map((x, j) => (j === i ? w : x)));
  return (
    <>
      {widgets.length === 0 && <p className="adm-note">No widgets yet. Add one below, then place it with the Order card.</p>}
      {widgets.map((w, i) => (
        <div className="adm-wg" key={w.id}>
          <div className="adm-wg-hd">
            <span className="adm-wg-type">{LABEL[w.type]}</span>
            <input
              className="adm-in"
              aria-label={`${LABEL[w.type]} heading (optional)`}
              placeholder="Heading (optional)"
              value={w.title ?? ""}
              maxLength={120}
              onChange={(e) => set(i, { ...w, title: e.target.value || undefined })}
            />
            <span className="btns">
              <IconBtn
                kind="del"
                label={`Remove ${LABEL[w.type].toLowerCase()} widget`}
                onClick={() => {
                  if (window.confirm(`Remove this ${LABEL[w.type].toLowerCase()} widget? (Nothing is published until you save.)`)) onChange(without(widgets, i));
                }}
              />
            </span>
          </div>
          {w.type === "buttons" && <ButtonsEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "carousel" && <CarouselEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "cards" && <CardsEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "timeline" && <TimelineEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "quotes" && <QuotesEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "travelmap" && <TravelMapEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "countdown" && <CountdownEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "posts" && <PostsEditor w={w} set={(n) => set(i, n)} />}
          {w.type === "gameday" && <p className="adm-note">Shows Ohio State’s last result and next game, updated automatically from ESPN’s public schedule. Hidden if the schedule can’t be reached.</p>}
          {w.type === "strava" && <StravaEditor />}
          {w.type === "racemap" && <RaceMapNote races={races} />}
        </div>
      ))}
      {widgets.length < MAX_WIDGETS && (
        <>
          {[false, true].map((live) => (
            <div className="adm-wg-add" role="group" aria-label={live ? "Add a live widget" : "Add a widget"} key={String(live)}>
              <span className="adm-wg-grp">{live ? "Live" : "Add"}</span>
              {WIDGET_TYPES.filter((t) => LIVE_WIDGETS.includes(t.type) === live)
                // One of each live widget per section is plenty (countdowns can repeat).
                .filter((t) => !live || t.type === "countdown" || !widgets.some((w) => w.type === t.type))
                .map((t) => (
                  <button key={t.type} type="button" className="adm-add" title={t.help} onClick={() => onChange([...widgets, blank(t.type)])}>
                    + {t.label}
                  </button>
                ))}
            </div>
          ))}
        </>
      )}
    </>
  );
}

type Of<T extends WidgetType> = Extract<Widget, { type: T }>;

function ButtonsEditor({ w, set }: { w: Of<"buttons">; set: (w: Of<"buttons">) => void }) {
  const items = w.buttons;
  return (
    <>
      {items.map((b, i) => {
        const bad = Boolean(b.url) && !safeUrl(b.url);
        return (
          <div className="adm-row" key={i}>
            <span className="n">{i + 1}</span>
            <input className="adm-in a" aria-label={`Button ${i + 1} label`} placeholder="Label" value={b.label} maxLength={60} onChange={(e) => set({ ...w, buttons: patch(items, i, { label: e.target.value }) })} />
            <input
              className={`adm-in b${bad ? " bad" : ""}`}
              aria-label={`Button ${i + 1} link`}
              aria-invalid={bad}
              placeholder="https://…, /page or #contact"
              value={b.url}
              maxLength={500}
              onChange={(e) => set({ ...w, buttons: patch(items, i, { url: e.target.value }) })}
            />
            <span className="btns">
              <IconBtn kind="up" label={`Move button ${i + 1} up`} disabled={i === 0} onClick={() => set({ ...w, buttons: move(items, i, -1) })} />
              <IconBtn kind="down" label={`Move button ${i + 1} down`} disabled={i === items.length - 1} onClick={() => set({ ...w, buttons: move(items, i, 1) })} />
              <IconBtn kind="del" label={`Remove button ${i + 1}`} onClick={() => set({ ...w, buttons: without(items, i) })} />
            </span>
          </div>
        );
      })}
      {items.some((b) => b.url && !safeUrl(b.url)) && <p className="adm-err">Use a full https:// address, a site path like /blog, or #contact.</p>}
      {items.length < 6 && (
        <button type="button" className="adm-add" onClick={() => set({ ...w, buttons: [...items, { label: "", url: "" }] })}>
          + Add button
        </button>
      )}
    </>
  );
}

/** Shrinks a photo in the browser before upload: at most 1800px, JPEG. This also drops
 *  the file's hidden metadata (camera details and GPS location). */
async function prepare(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("encode"))), "image/jpeg", 0.86));
}

function CarouselEditor({ w, set }: { w: Of<"carousel">; set: (w: Of<"carousel">) => void }) {
  const items = w.photos;
  const [status, setStatus] = useState<{ busy: boolean; msg: string; bad?: boolean }>({ busy: false, msg: "" });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 24 - items.length);
    let added = [...items];
    for (let n = 0; n < list.length; n++) {
      setStatus({ busy: true, msg: `Uploading ${n + 1} of ${list.length}…` });
      try {
        const blob = await prepare(list[n]);
        const fd = new FormData();
        fd.append("file", blob, "photo.jpg");
        const res = await fetch("/api/site-media", { method: "POST", body: fd });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body.url) throw new Error(body.error || `Upload failed (${res.status}).`);
        added = [...added, { src: body.url as string, alt: "" }];
        set({ ...w, photos: added });
      } catch (err) {
        const msg = err instanceof Error && err.message !== "encode" ? err.message : "Couldn’t read that photo. Try a JPEG or PNG.";
        setStatus({ busy: false, msg: `${list[n].name}: ${msg}`, bad: true });
        return;
      }
    }
    setStatus({ busy: false, msg: list.length === 1 ? "Photo added. Describe it below." : `${list.length} photos added. Describe each one below.` });
  }

  return (
    <>
      {items.map((p, i) => (
        <div className="adm-photo" key={p.src + i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" />
          <div className="fields">
            <input
              className={`adm-in${p.alt ? "" : " warn"}`}
              aria-label={`Photo ${i + 1} description`}
              placeholder="Describe the photo (read aloud to screen readers)"
              value={p.alt}
              maxLength={200}
              onChange={(e) => set({ ...w, photos: patch(items, i, { alt: e.target.value }) })}
            />
            <input
              className="adm-in"
              aria-label={`Photo ${i + 1} caption`}
              placeholder="Caption (optional, shown under the photo)"
              value={p.caption ?? ""}
              maxLength={200}
              onChange={(e) => set({ ...w, photos: patch(items, i, { caption: e.target.value || undefined }) })}
            />
          </div>
          <span className="btns">
            <IconBtn kind="up" label={`Move photo ${i + 1} up`} disabled={i === 0} onClick={() => set({ ...w, photos: move(items, i, -1) })} />
            <IconBtn kind="down" label={`Move photo ${i + 1} down`} disabled={i === items.length - 1} onClick={() => set({ ...w, photos: move(items, i, 1) })} />
            <IconBtn kind="del" label={`Remove photo ${i + 1}`} onClick={() => set({ ...w, photos: without(items, i) })} />
          </span>
        </div>
      ))}
      {items.length < 24 && (
        <label className={`adm-add adm-upload${status.busy ? " busy" : ""}`}>
          {status.busy ? "Uploading…" : "+ Add photos"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple disabled={status.busy} onChange={(e) => (upload(e.target.files), (e.target.value = ""))} />
        </label>
      )}
      {status.msg && (
        <p className={status.bad ? "adm-err" : "adm-note"} role="status">
          {status.msg}
        </p>
      )}
      {items.length > 0 && <p className="adm-note">Photos are resized for the web and their location data is removed before upload. They’re public once you publish.</p>}
    </>
  );
}

function CardsEditor({ w, set }: { w: Of<"cards">; set: (w: Of<"cards">) => void }) {
  const items = w.cards;
  return (
    <>
      {items.map((c, i) => (
        <div className="adm-row card" key={i}>
          <span className="n">{i + 1}</span>
          <input className="adm-in a" aria-label={`Card ${i + 1} front`} placeholder="Front (question)" value={c.front} maxLength={200} onChange={(e) => set({ ...w, cards: patch(items, i, { front: e.target.value }) })} />
          <textarea className="adm-in b" rows={2} aria-label={`Card ${i + 1} back`} placeholder="Back (answer)" value={c.back} maxLength={400} onChange={(e) => set({ ...w, cards: patch(items, i, { back: e.target.value }) })} />
          <span className="btns">
            <IconBtn kind="up" label={`Move card ${i + 1} up`} disabled={i === 0} onClick={() => set({ ...w, cards: move(items, i, -1) })} />
            <IconBtn kind="down" label={`Move card ${i + 1} down`} disabled={i === items.length - 1} onClick={() => set({ ...w, cards: move(items, i, 1) })} />
            <IconBtn kind="del" label={`Remove card ${i + 1}`} onClick={() => set({ ...w, cards: without(items, i) })} />
          </span>
        </div>
      ))}
      {items.length < 100 && (
        <button type="button" className="adm-add" onClick={() => set({ ...w, cards: [...items, { front: "", back: "" }] })}>
          + Add card
        </button>
      )}
    </>
  );
}

function QuotesEditor({ w, set }: { w: Of<"quotes">; set: (w: Of<"quotes">) => void }) {
  const items = w.quotes;
  return (
    <>
      {items.map((q, i) => (
        <div className="adm-row card" key={i}>
          <span className="n">{i + 1}</span>
          <textarea className="adm-in a" rows={2} aria-label={`Quote ${i + 1}`} placeholder="The quote" value={q.text} maxLength={600} onChange={(e) => set({ ...w, quotes: patch(items, i, { text: e.target.value }) })} />
          <input className="adm-in b" aria-label={`Quote ${i + 1} speaker`} placeholder="Who said it" value={q.by} maxLength={120} onChange={(e) => set({ ...w, quotes: patch(items, i, { by: e.target.value }) })} />
          <span className="btns">
            <IconBtn kind="up" label={`Move quote ${i + 1} up`} disabled={i === 0} onClick={() => set({ ...w, quotes: move(items, i, -1) })} />
            <IconBtn kind="down" label={`Move quote ${i + 1} down`} disabled={i === items.length - 1} onClick={() => set({ ...w, quotes: move(items, i, 1) })} />
            <IconBtn kind="del" label={`Remove quote ${i + 1}`} onClick={() => set({ ...w, quotes: without(items, i) })} />
          </span>
        </div>
      ))}
      {items.length < 100 && (
        <button type="button" className="adm-add" onClick={() => set({ ...w, quotes: [...items, { text: "", by: "" }] })}>
          + Add quote
        </button>
      )}
    </>
  );
}

function TravelMapEditor({ w, set }: { w: Of<"travelmap">; set: (w: Of<"travelmap">) => void }) {
  // Keep the raw text while typing so blank lines don't vanish under the cursor.
  const [text, setText] = useState(() => w.places.join("\n"));
  const [map, setMap] = useState<WorldMap | null>(null);
  useEffect(() => {
    loadWorldMap().then(setMap, () => {});
  }, []);
  const m = map ? matchPlaces(w.places, map) : null;
  return (
    <>
      <label className="adm-lbl">
        Places visited, one per line
        <textarea
          className="adm-in"
          rows={10}
          value={text}
          placeholder={"United States\nCanada\nScotland"}
          onChange={(e) => {
            setText(e.target.value);
            const seen = new Set<string>();
            const places = e.target.value
              .split("\n")
              .map((l) => l.trim())
              .filter((l) => l && !seen.has(l.toLowerCase()) && seen.add(l.toLowerCase()));
            set({ ...w, places: places.slice(0, 250) });
          }}
        />
      </label>
      <p className="adm-note">
        {w.places.length} place{w.places.length === 1 ? "" : "s"}. England, Scotland, Wales and Northern Ireland all light up the UK; tiny places like Monaco show as a dot.
      </p>
      {m && m.unmatched.length > 0 && <p className="adm-err">Not on the map (name not recognised): {m.unmatched.join(", ")}. Try the country’s usual English name.</p>}
    </>
  );
}

function TimelineEditor({ w, set }: { w: Of<"timeline">; set: (w: Of<"timeline">) => void }) {
  const items = w.events;
  return (
    <>
      {items.map((e, i) => (
        <div className="adm-row event" key={i}>
          <span className="n">{i + 1}</span>
          <input className="adm-in d" aria-label={`Milestone ${i + 1} date`} placeholder="2010" value={e.date} maxLength={40} onChange={(ev) => set({ ...w, events: patch(items, i, { date: ev.target.value }) })} />
          <input className="adm-in a" aria-label={`Milestone ${i + 1} title`} placeholder="What happened" value={e.title} maxLength={120} onChange={(ev) => set({ ...w, events: patch(items, i, { title: ev.target.value }) })} />
          <input className="adm-in b" aria-label={`Milestone ${i + 1} detail`} placeholder="Detail (optional)" value={e.detail ?? ""} maxLength={300} onChange={(ev) => set({ ...w, events: patch(items, i, { detail: ev.target.value || undefined }) })} />
          <span className="btns">
            <IconBtn kind="up" label={`Move milestone ${i + 1} up`} disabled={i === 0} onClick={() => set({ ...w, events: move(items, i, -1) })} />
            <IconBtn kind="down" label={`Move milestone ${i + 1} down`} disabled={i === items.length - 1} onClick={() => set({ ...w, events: move(items, i, 1) })} />
            <IconBtn kind="del" label={`Remove milestone ${i + 1}`} onClick={() => set({ ...w, events: without(items, i) })} />
          </span>
        </div>
      ))}
      {items.length < 40 && (
        <button type="button" className="adm-add" onClick={() => set({ ...w, events: [...items, { date: "", title: "" }] })}>
          + Add milestone
        </button>
      )}
    </>
  );
}

function CountdownEditor({ w, set }: { w: Of<"countdown">; set: (w: Of<"countdown">) => void }) {
  const bad = Boolean(w.url) && !safeUrl(w.url ?? "");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  return (
    <>
      <div className="adm-cd">
        <label>
          <span>What</span>
          <input className="adm-in" placeholder="e.g. Berlin Marathon" value={w.label} maxLength={80} onChange={(e) => set({ ...w, label: e.target.value })} />
        </label>
        <label>
          <span>Date</span>
          <input className="adm-in" type="date" value={w.date} onChange={(e) => set({ ...w, date: e.target.value })} />
        </label>
        <label>
          <span>Time (ET, optional)</span>
          <input className="adm-in" type="time" value={w.time ?? ""} onChange={(e) => set({ ...w, time: e.target.value || undefined })} />
        </label>
        <label className="wide">
          <span>Link (optional)</span>
          <input
            className={`adm-in${bad ? " bad" : ""}`}
            placeholder="https://… or #running"
            value={w.url ?? ""}
            maxLength={500}
            aria-invalid={bad}
            onChange={(e) => set({ ...w, url: e.target.value || undefined })}
          />
        </label>
      </div>
      {bad && <p className="adm-err">Use a web address (https://…), a page on this site (/…) or a panel (#contact).</p>}
      {!w.label || !w.date ? (
        <p className="adm-note">Needs a name and a date to show.</p>
      ) : w.date < today ? (
        <p className="adm-err">That date has passed, so the countdown is hidden. Pick the next one.</p>
      ) : (
        <p className="adm-note">Counts down in New York time and hides itself the day after.</p>
      )}
    </>
  );
}

function PostsEditor({ w, set }: { w: Of<"posts">; set: (w: Of<"posts">) => void }) {
  return (
    <div className="adm-cd">
      <label>
        <span>Posts to show</span>
        <select className="adm-in" value={w.count} onChange={(e) => set({ ...w, count: Number(e.target.value) })}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <p className="adm-note wide">The newest posts from your Substack, refreshed about every 30 minutes.</p>
    </div>
  );
}

type StravaStatus = { configured: boolean; connected: boolean; name: string | null };

function StravaEditor() {
  const [s, setS] = useState<StravaStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    const check = () =>
      fetch("/api/strava/status", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((j) => (setS(j), setErr("")))
        .catch(() => setErr("Couldn’t check the Strava connection."));
    check();
    // Connecting happens in another tab; re-check when you come back to this one.
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, []);
  async function disconnect() {
    if (!window.confirm("Disconnect Strava? The latest-run widget will hide until you connect again.")) return;
    setBusy(true);
    const r = await fetch("/api/strava/disconnect", { method: "POST" }).catch(() => null);
    setBusy(false);
    if (r?.ok) setS((p) => (p ? { ...p, connected: false, name: null } : p));
    else setErr("Couldn’t disconnect. Try again.");
  }
  if (err) return <p className="adm-err">{err}</p>;
  if (!s) return <p className="adm-note">Checking Strava…</p>;
  if (!s.configured)
    return (
      <p className="adm-note">
        Strava isn’t set up on this site yet: add <code>STRAVA_CLIENT_ID</code> and <code>STRAVA_CLIENT_SECRET</code> in Vercel, redeploy, then come back here to connect.
      </p>
    );
  const host = typeof window === "undefined" ? "" : window.location.hostname;
  // Vercel's per-deploy addresses (…-abc123xyz-team.vercel.app) change on every push, so Strava can't match them.
  const perDeploy = /-[a-z0-9]{9}-[a-z0-9-]+\.vercel\.app$/.test(host);
  return (
    <>
    <div className="adm-strava">
      <span className={`dot${s.connected ? " on" : ""}`} aria-hidden="true" />
      <span className="msg">{s.connected ? `Connected${s.name ? ` as ${s.name}` : ""}. Shows your latest run that’s visible to everyone on Strava.` : "Not connected. The widget stays hidden until you connect. Strava opens in a new tab, so nothing here is lost."}</span>
      {s.connected ? (
        <button type="button" className="adm-add" disabled={busy} onClick={disconnect}>
          Disconnect
        </button>
      ) : (
        <a className="adm-add solid" href="/api/strava/connect" target="_blank" rel="noopener">
          Connect Strava
        </a>
      )}
    </div>
    {!s.connected && (
      <div className="adm-strava-help">
        <p>
          Before connecting, open <b>strava.com/settings/api</b> and set <b>Authorization Callback Domain</b> to exactly:
        </p>
        <code className="adm-copy">{host}</code>
        <p>Just the domain: no https://, no slash. If Strava says “redirect_uri invalid”, this is the setting that doesn’t match.</p>
        {perDeploy && (
          <p className="adm-err">
            This address belongs to a single deploy and changes every time you push. Open the admin from the branch’s preview address instead
            (Vercel: the study-redesign row under Active Branches, or the Domains list on the deployment), then use that domain.
          </p>
        )}
      </div>
    )}
    </>
  );
}

function RaceMapNote({ races }: { races?: Race[] }) {
  const m = buildRaceMap(races);
  return (
    <>
      <p className="adm-note">
        Built from the marathon history under Running: {m.pins.reduce((s, p) => s + p.races, 0)} finishes in {m.cities} cities.
      </p>
      {m.unmapped.length > 0 && <p className="adm-err">Not on the map (city not recognised): {m.unmapped.join(", ")}. Include the city in the race name, e.g. “Richmond Marathon”.</p>}
    </>
  );
}
