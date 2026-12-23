import html from "@/lib/games/cryptid-clash";

// The game itself: one self-contained HTML file (games/cryptid-clash.html),
// shown inside the project page below. Served under /fun so the admin's
// on/off switch for Cryptid Clash hides it too.
export const dynamic = "force-static";

export function GET() {
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
