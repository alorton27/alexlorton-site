import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { getToken } from "next-auth/jwt";
import { hiddenToolPaths, isHidden } from "@/lib/study/hidden-tools";

// /dashboard: signed-out visitors go to the restyled /login.
const requireAuth = withAuth({ pages: { signIn: "/login" } });

export default async function middleware(req: NextRequest, ev: NextFetchEvent) {
  if (req.nextUrl.pathname.startsWith("/dashboard")) {
    return requireAuth(req as NextRequestWithAuth, ev);
  }

  // /fun/*: a tool switched off in the admin is "not found" for everyone but the admin.
  const hidden = await hiddenToolPaths();
  if (!hidden.length || !isHidden(req.nextUrl.pathname, hidden)) return NextResponse.next();

  const token = await getToken({ req }).catch(() => null);
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (admin && typeof token?.email === "string" && token.email.toLowerCase() === admin) {
    return NextResponse.next();
  }
  // Rewrite to a path with no page, so Next renders its 404 with a 404 status.
  return NextResponse.rewrite(new URL("/_hidden-tool", req.url), { headers: { "x-robots-tag": "noindex" } });
}

export const config = {
  matcher: ["/dashboard/:path*", "/fun/:path*"],
};
