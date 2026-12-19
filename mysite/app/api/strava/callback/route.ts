import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "crypto";
import { adminOnly } from "@/lib/study/admin-guard";
import { setIntegration } from "@/lib/study/store";
import type { StravaTokens } from "@/lib/study/live";

const back = (req: NextRequest, status: string) => {
  const res = NextResponse.redirect(new URL(`/dashboard/study?strava=${status}`, req.url));
  res.cookies.delete({ name: "strava_state", path: "/api/strava" });
  return res;
};

/** Strava sends you back here with a one-time code, which is swapped for tokens stored server-side. */
export async function GET(req: NextRequest) {
  const denied = await adminOnly(req);
  if (denied) return NextResponse.redirect(new URL("/login?callbackUrl=/dashboard/study", req.url));

  const q = req.nextUrl.searchParams;
  const state = q.get("state") ?? "";
  const expected = req.cookies.get("strava_state")?.value ?? "";
  if (!expected || state.length !== expected.length || !timingSafeEqual(Buffer.from(state), Buffer.from(expected))) return back(req, "error");
  if (q.get("error")) return back(req, "cancelled");
  const scope = (q.get("scope") ?? "").split(",");
  if (!scope.includes("activity:read") && !scope.includes("activity:read_all")) return back(req, "scope");
  const code = q.get("code");
  if (!code) return back(req, "error");

  try {
    const res = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.STRAVA_CLIENT_ID ?? "",
        client_secret: process.env.STRAVA_CLIENT_SECRET ?? "",
        code,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[strava] code exchange failed:", res.status);
      return back(req, "error");
    }
    const t = (await res.json()) as StravaTokens & { athlete?: { id?: number; firstname?: string } };
    const tokens: StravaTokens = {
      access_token: t.access_token,
      refresh_token: t.refresh_token,
      expires_at: t.expires_at,
      athlete: { id: t.athlete?.id, firstname: t.athlete?.firstname },
    };
    await setIntegration("strava", tokens);
    return back(req, "connected");
  } catch (e) {
    console.error("[strava] callback:", e instanceof Error ? e.message : e);
    return back(req, "error");
  }
}
