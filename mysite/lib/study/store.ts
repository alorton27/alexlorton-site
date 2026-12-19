import { SEED_CONTENT, type StudyContent } from "./content";
import { sanitizeContent } from "./sanitize";

/**
 * Study content lives in one Supabase row: site_content(id, data jsonb, updated_at).
 * Server-only: these functions read env vars that must never reach the browser.
 *
 *   SUPABASE_URL               https://<ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  secret key; used for saves (and reads if no anon key)
 *   SUPABASE_ANON_KEY          optional publishable/anon key for reads (RLS allows select)
 *   SITE_CONTENT_ROW           optional row id; "study" by default, e.g. "study-beta" on staging
 *
 * With no Supabase settings the site runs from content/site-content.json and saving is off.
 */

export const CONTENT_TAG = "site-content";

const env = () => ({
  url: process.env.SUPABASE_URL?.replace(/\/+$/, ""),
  service: process.env.SUPABASE_SERVICE_ROLE_KEY,
  anon: process.env.SUPABASE_ANON_KEY,
  row: process.env.SITE_CONTENT_ROW || "study",
});

export const storageConfigured = () => {
  const e = env();
  return Boolean(e.url && e.service);
};

function headers(key: string): HeadersInit {
  const h: Record<string, string> = { apikey: key, "content-type": "application/json" };
  // Legacy anon/service_role keys are JWTs and also go in Authorization;
  // the newer sb_publishable_/sb_secret_ keys go in apikey only.
  if (key.startsWith("eyJ")) h.authorization = `Bearer ${key}`;
  return h;
}

export type LoadedContent = { content: StudyContent; updatedAt: string | null; source: "database" | "seed" };

/**
 * Reads the content row. The public site uses the cached read (tagged, so a save
 * refreshes it at once); the admin passes fresh=true to always see the latest.
 */
export async function loadStudyContent({ fresh = false } = {}): Promise<LoadedContent> {
  const e = env();
  const key = e.anon || e.service;
  const seed: LoadedContent = { content: SEED_CONTENT, updatedAt: null, source: "seed" };
  if (!e.url || !key) return seed;
  try {
    const res = await fetch(
      `${e.url}/rest/v1/site_content?id=eq.${encodeURIComponent(e.row)}&select=data,updated_at`,
      {
        headers: headers(key),
        ...(fresh ? { cache: "no-store" as const } : { next: { tags: [CONTENT_TAG], revalidate: 3600 } }),
      }
    );
    if (!res.ok) throw new Error(`Supabase read failed: ${res.status}`);
    const rows = (await res.json()) as { data: unknown; updated_at: string }[];
    if (!rows.length) return seed;
    return {
      content: sanitizeContent(rows[0].data, SEED_CONTENT),
      updatedAt: rows[0].updated_at,
      source: "database",
    };
  } catch (err) {
    console.error("[site-content] falling back to the bundled content:", err);
    return seed;
  }
}

export async function getStudyContent(): Promise<StudyContent> {
  return (await loadStudyContent()).content;
}

export class SaveError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

/**
 * Upserts the row. `baseUpdatedAt` is the version the editor started from: if the
 * row changed since (another tab or device saved), the save is refused with 409.
 */
export async function saveStudyContent(content: StudyContent, baseUpdatedAt: string | null): Promise<string> {
  const e = env();
  if (!e.url || !e.service) throw new SaveError("Saving is off: Supabase isn’t connected yet.", 503);
  const where = `${e.url}/rest/v1/site_content?id=eq.${encodeURIComponent(e.row)}`;

  const cur = await fetch(`${where}&select=updated_at`, { headers: headers(e.service), cache: "no-store" });
  if (!cur.ok) throw new SaveError(`Couldn’t reach the database (${cur.status}).`, 502);
  const existing = (await cur.json()) as { updated_at: string }[];
  const current = existing[0]?.updated_at ?? null;
  if (current && baseUpdatedAt && new Date(current).getTime() !== new Date(baseUpdatedAt).getTime()) {
    throw new SaveError("Someone saved a newer version since you opened the editor. Reload to get it, then redo your change.", 409);
  }

  const updatedAt = new Date().toISOString();
  const res = await fetch(`${e.url}/rest/v1/site_content?on_conflict=id`, {
    method: "POST",
    headers: { ...headers(e.service), prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ id: e.row, data: content, updated_at: updatedAt }]),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[site-content] save failed:", res.status, await res.text().catch(() => ""));
    throw new SaveError(`The database refused the save (${res.status}).`, 502);
  }
  return updatedAt;
}

/* ── Photos for widgets: Supabase Storage, public bucket "site-media" ── */

export const MEDIA_BUCKET = "site-media";

/** Stores an image and returns its public URL. Server-only (uses the secret key). */
export async function uploadMedia(bytes: ArrayBuffer, contentType: string, ext: string): Promise<string> {
  const e = env();
  if (!e.url || !e.service) throw new SaveError("Uploads are off: Supabase isn’t connected yet.", 503);
  const d = new Date();
  const path = `${e.row}/${d.getUTCFullYear()}/${crypto.randomUUID()}.${ext}`;
  const res = await fetch(`${e.url}/storage/v1/object/${MEDIA_BUCKET}/${path}`, {
    method: "POST",
    headers: { ...headers(e.service), "content-type": contentType, "cache-control": "31536000", "x-upsert": "false" },
    body: bytes,
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("[site-media] upload failed:", res.status, await res.text().catch(() => ""));
    throw new SaveError(`Storage refused the upload (${res.status}).`, 502);
  }
  return `${e.url}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`;
}

/* ── Connected services (server-only rows in public.integrations) ── */

export async function getIntegration<T>(id: string): Promise<T | null> {
  const e = env();
  if (!e.url || !e.service) return null;
  const res = await fetch(`${e.url}/rest/v1/integrations?id=eq.${encodeURIComponent(id)}&select=data`, {
    headers: headers(e.service),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`integrations read failed: ${res.status}`);
  const rows = (await res.json()) as { data: T }[];
  return rows[0]?.data ?? null;
}

export async function setIntegration(id: string, data: unknown): Promise<void> {
  const e = env();
  if (!e.url || !e.service) throw new SaveError("Supabase isn’t connected yet.", 503);
  const res = await fetch(`${e.url}/rest/v1/integrations?on_conflict=id`, {
    method: "POST",
    headers: { ...headers(e.service), prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ id, data, updated_at: new Date().toISOString() }]),
    cache: "no-store",
  });
  if (!res.ok) throw new SaveError(`The database refused the save (${res.status}).`, 502);
}

export async function deleteIntegration(id: string): Promise<void> {
  const e = env();
  if (!e.url || !e.service) return;
  await fetch(`${e.url}/rest/v1/integrations?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: headers(e.service),
    cache: "no-store",
  });
}
