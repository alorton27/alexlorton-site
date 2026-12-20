/** @type {import('next').NextConfig} */

// Vercel sets VERCEL_ENV to "production" only for the live site (main → alexlorton.com).
// Every other build (previews, beta.alexlorton.com, local) is kept out of search engines.
const isProduction = process.env.VERCEL_ENV === "production";

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "substackcdn.com" },
      { protocol: "https", hostname: "public.substack.com" },
      { protocol: "https", hostname: "*.substack.com" }, // safety net
    ],
  },
  async headers() {
    const always = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: isProduction ? always : [...always, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // The admin and sign-in pages never belong in search results.
      { source: "/dashboard/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/login", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};
module.exports = nextConfig;
