import type { Metadata } from "next";
import "./globals.css";

const DESCRIPTION = "Operator, investor and marathoner in New York. Co-founder of Cater2.me. Take a look around the study.";

export const metadata: Metadata = {
  title: "Alex Lorton",
  description: DESCRIPTION,
  metadataBase: new URL("https://alexlorton.com"),
  openGraph: {
    title: "Alex Lorton",
    description: DESCRIPTION,
    url: "https://alexlorton.com",
    siteName: "Alex Lorton",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Alex Lorton’s study: a desk, bookshelf, Ohio State pennant and race medals" }],
  },
  twitter: { card: "summary_large_image", title: "Alex Lorton", description: DESCRIPTION, images: ["/og.jpg"] },
};

export const viewport = { themeColor: "#111214" };

/**
 * Bare root layout. The Study home page, /login and /dashboard/study draw their own
 * full-screen layouts; every other page lives in app/(site), whose layout adds the
 * site header and footer.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">{children}</body>
    </html>
  );
}
