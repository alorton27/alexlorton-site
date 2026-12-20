import type { MetadataRoute } from "next";

/** Public pages only; the admin and sign-in stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://alexlorton.com";
  return ["/", "/blog", "/about", "/contact"].map((p) => ({ url: `${base}${p}`, lastModified: new Date() }));
}
