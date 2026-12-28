import type { Metadata } from "next";
import { version } from "@/lib/games/cryptid-clash";

export const metadata: Metadata = {
  title: "Cryptid Clash · Alex Lorton",
  description: "A turn-based artillery game: pick a cryptid, set your angle and velocity, and knock out the other one.",
};

/** The game fills everything under the "Back to the study" bar (and the
 *  whole screen on a phone held sideways; see toolbar.css). The ?v= changes
 *  with each version of the game, so browsers never show a stale copy. */
export default function CryptidClashPage() {
  return (
    <main className="cc-play">
      <iframe
        src={`/fun/cryptid-clash/play?v=${version}`}
        title="Cryptid Clash"
        style={{ display: "block", width: "100%", height: "100%", border: 0, background: "#000" }}
        allow="autoplay"
      />
    </main>
  );
}
