"use client";

import { useState } from "react";
import { WIDGET_TYPES, type Widget, type WidgetType } from "@/lib/study/content";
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
  }
}

const LABEL = Object.fromEntries(WIDGET_TYPES.map((t) => [t.type, t.label])) as Record<WidgetType, string>;

export default function WidgetsEditor({ widgets, onChange }: { widgets: Widget[]; onChange: (w: Widget[]) => void }) {
  const set = (i: number, w: Widget) => onChange(widgets.map((x, j) => (j === i ? w : x)));
  return (
    <>
      {widgets.length === 0 && <p className="adm-note">No widgets yet. Add one below; it appears in the pop-out after the highlights.</p>}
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
              <IconBtn kind="up" label={`Move ${LABEL[w.type].toLowerCase()} widget up`} disabled={i === 0} onClick={() => onChange(move(widgets, i, -1))} />
              <IconBtn kind="down" label={`Move ${LABEL[w.type].toLowerCase()} widget down`} disabled={i === widgets.length - 1} onClick={() => onChange(move(widgets, i, 1))} />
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
        </div>
      ))}
      {widgets.length < MAX_WIDGETS && (
        <div className="adm-wg-add" role="group" aria-label="Add a widget">
          {WIDGET_TYPES.map((t) => (
            <button key={t.type} type="button" className="adm-add" title={t.help} onClick={() => onChange([...widgets, blank(t.type)])}>
              + {t.label}
            </button>
          ))}
        </div>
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
      {items.length < 24 && (
        <button type="button" className="adm-add" onClick={() => set({ ...w, cards: [...items, { front: "", back: "" }] })}>
          + Add card
        </button>
      )}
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
