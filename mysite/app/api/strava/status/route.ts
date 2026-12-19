import { NextResponse, type NextRequest } from "next/server";
import { adminOnly } from "@/lib/study/admin-guard";
import { getIntegration } from "@/lib/study/store";
import { stravaConfigured, type StravaTokens } from "@/lib/study/live";

/** Admin only: whether Strava is set up and connected (never returns tokens). */
export async function GET(req: NextRequest) {
  const denied = await adminOnly(req);
  if (denied) return denied;
  const configured = stravaConfigured();
  const t = configured ? await getIntegration<StravaTokens>("strava").catch(() => null) : null;
  return NextResponse.json(
    { configured, connected: Boolean(t?.refresh_token), name: t?.athlete?.firstname ?? null },
    { headers: { "cache-control": "no-store" } }
  );
}
