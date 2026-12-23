import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cryptid Clash · Alex Lorton",
  description: "A turn-based artillery game: pick a cryptid, set your angle and velocity, and knock out the other one.",
};

/** The game fills everything under the "Back to the study" bar. */
export default function CryptidClashPage() {
  return (
    <main style={{ background: "#000", height: "calc(100dvh - 52px)" }}>
      <iframe
        src="/fun/cryptid-clash/play"
        title="Cryptid Clash"
        style={{ display: "block", width: "100%", height: "100%", border: 0, background: "#000" }}
        allow="autoplay"
      />
    </main>
  );
}
