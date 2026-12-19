import { NextResponse } from "next/server";
import { gameday, latestPosts, latestRun } from "@/lib/study/live";

/**
 * Public, read-only data for the live widgets. Every response is small and
 * already trimmed for display; the CDN keeps it for 15 minutes so visitors
 * never hit the upstream services directly.
 */
const SOURCES = { blog: latestPosts, gameday, strava: latestRun } as const;
type Kind = keyof typeof SOURCES;

export async function GET(_req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  if (!(kind in SOURCES)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let data: unknown = null;
  try {
    data = await SOURCES[kind as Kind]();
  } catch (e) {
    console.error(`[live/${kind}]`, e instanceof Error ? e.message : e);
  }
  return NextResponse.json(
    { data },
    {
      headers: {
        // Failures are cached briefly so a broken feed is retried soon.
        "cache-control": data ? "public, s-maxage=900, stale-while-revalidate=3600" : "public, s-maxage=120",
      },
    }
  );
}
