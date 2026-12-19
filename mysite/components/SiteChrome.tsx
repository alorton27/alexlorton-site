"use client";

import { usePathname } from "next/navigation";

/** Pages that draw their own full-screen layout, without the site header and footer. */
const BARE = ["/", "/login", "/dashboard/study"];

/** Renders site-wide chrome (header, footer) everywhere except the bare pages above. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return BARE.includes(usePathname()) ? null : <>{children}</>;
}
