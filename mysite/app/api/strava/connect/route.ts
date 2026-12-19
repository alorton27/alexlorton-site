import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "crypto";
import { adminOnly } from "@/lib/study/admin-guard";
import { stravaConfigured } from "@/lib/study/live";

/** Admin only: sends you to Strava to allow the site to read your activities. */
export async function GET(req: NextRequest) {
  const denied = await adminOnly(req);
  if (denied) return NextResponse.redirect(new URL("/login?callbackUrl=/dashboard/study", req.url));
  if (!stravaConfigured()) return NextResponse.redirect(new URL("/dashboard/study?strava=not-configured", req.url));

  const state = randomBytes(16).toString("hex");
  const url = new URL("https://www.strava.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.STRAVA_CLIENT_ID!);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", new URL("/api/strava/callback", req.url).toString());
  url.searchParams.set("approval_prompt", "auto");
  // activity:read covers activities visible to everyone and followers; private ones are never requested.
  url.searchParams.set("scope", "read,activity:read");
  url.searchParams.set("state", state);

  const res = NextResponse.redirect(url);
  res.cookies.set("strava_state", state, { httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/api/strava", maxAge: 600 });
  return res;
}
