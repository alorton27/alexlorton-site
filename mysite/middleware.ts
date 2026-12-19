import { withAuth } from "next-auth/middleware";

// Protect any route that starts with /dashboard; signed-out visitors go to the restyled /login.
export default withAuth({ pages: { signIn: "/login" } });

export const config = {
  matcher: ["/dashboard/:path*"],
};
