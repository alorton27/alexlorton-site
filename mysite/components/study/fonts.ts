import localFont from "next/font/local";

/*
 * Self-hosted (OFL-licensed) fonts, latin subset, so builds never depend on
 * reaching Google Fonts. Inter and Newsreader are variable fonts covering the
 * weights the Study uses; Caveat is the single 600 weight for the kids' drawing.
 */
export const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 800",
  variable: "--font-inter",
  display: "swap",
});
export const newsreader = localFont({
  src: "./fonts/newsreader-latin.woff2",
  weight: "400 500",
  variable: "--font-newsreader",
  display: "swap",
});
export const caveat = localFont({
  src: "./fonts/caveat-600-latin.woff2",
  weight: "600",
  variable: "--font-caveat",
  display: "swap",
});

export const studyFontVars = `${inter.variable} ${newsreader.variable} ${caveat.variable}`;
