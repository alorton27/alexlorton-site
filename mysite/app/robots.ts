import type { MetadataRoute } from "next";

/** Live site: everything public except the admin. Previews and beta: nothing. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/login", "/api/"] },
    sitemap: "https://alexlorton.com/sitemap.xml",
  };
}
