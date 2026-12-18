"use client";

import { usePathname } from "next/navigation";

/** Renders site-wide chrome (header, footer) everywhere except the full-screen Study home page. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}
