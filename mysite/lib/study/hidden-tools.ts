/**
 * Which tool pages are switched off in the admin (Projects rows with hidden: true).
 * Used by middleware, so it reads Supabase directly with a short in-memory cache
 * rather than through Next's data cache. Server-only: never import from client code.
 */

const TTL_MS = 30_000;
let cache: { at: number; paths: string[] } | null = null;

/** Normalises a link like "/fun/timer/" or "/fun/timer?x" to "/fun/timer". */
export const toolPath = (href: string) => href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

export async function hiddenToolPaths(): Promise<string[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.paths;

  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const row = process.env.SITE_CONTENT_ROW || "study";
  if (!url || !key) return [];

  try {
    const h: Record<string, string> = { apikey: key };
    if (key.startsWith("eyJ")) h.authorization = `Bearer ${key}`;
    const res = await fetch(`${url}/rest/v1/site_content?id=eq.${encodeURIComponent(row)}&select=rows:data->lab->rows`, {
      headers: h,
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) throw new Error(String(res.status));
    const [first] = (await res.json()) as { rows?: { href?: unknown; hidden?: unknown }[] }[];
    const paths = (first?.rows ?? [])
      .filter((r) => r?.hidden === true && typeof r.href === "string" && r.href.startsWith("/"))
      .map((r) => toolPath(r.href as string));
    cache = { at: Date.now(), paths };
    return paths;
  } catch {
    // If the database can't be reached, keep the last known list (or show everything).
    return cache?.paths ?? [];
  }
}

export const isHidden = (pathname: string, hidden: string[]) => {
  const p = toolPath(pathname);
  return hidden.some((h) => p === h || p.startsWith(h + "/"));
};
