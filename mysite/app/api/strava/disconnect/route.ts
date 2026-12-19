import { NextResponse, type NextRequest } from "next/server";
import { adminOnly } from "@/lib/study/admin-guard";
import { deleteIntegration, getIntegration } from "@/lib/study/store";
import type { StravaTokens } from "@/lib/study/live";

/** Admin only: revokes the site's Strava access and forgets the tokens. */
export async function POST(req: NextRequest) {
  const denied = await adminOnly(req);
  if (denied) return denied;
  const t = await getIntegration<StravaTokens>("strava").catch(() => null);
  if (t?.access_token) {
    await fetch("https://www.strava.com/oauth/deauthorize", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ access_token: t.access_token }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => undefined);
  }
  await deleteIntegration("strava");
  return NextResponse.json({ ok: true });
}
