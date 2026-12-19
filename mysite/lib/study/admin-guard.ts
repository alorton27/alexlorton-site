import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

/**
 * For admin-only API routes: returns an error response unless the request comes
 * from the signed-in admin on this site; returns null when it may go ahead.
 */
export async function adminOnly(req: NextRequest): Promise<NextResponse | null> {
  const session = await getServerSession(authOptions);
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!session?.user?.email || (admin && session.user.email.toLowerCase() !== admin)) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  // Same-origin only (the session cookie is SameSite=Lax, this is belt and braces).
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  }
  return null;
}
