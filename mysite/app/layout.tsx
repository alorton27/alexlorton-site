import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alex Lorton",
  description: "Operator, investor, runner — personal site & projects.",
  metadataBase: new URL("https://alexlorton.com"),
  openGraph: {
    title: "Alex Lorton",
    description: "Operator, investor, runner — personal site & projects.",
    url: "https://alexlorton.com",
    siteName: "Alex Lorton",
  },
};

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
