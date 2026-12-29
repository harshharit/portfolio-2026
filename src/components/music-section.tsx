import type { CSSProperties } from "react";
import { SoundTitle } from "@/components/sound-title";
import { LeanStrip, type StripItem } from "@/components/ui/lean-strip";
import { PLAYLISTS } from "@/lib/playlists";

const COVERS: StripItem[] = PLAYLISTS.map(({ title, cover, link }) => ({
  src: cover,
  title,
  meta: "Open in Spotify",
  href: link,
}));

/* How long the last cover waits before the page moves on, in screen heights. */
const REST = 0.5;

/* The scene stays put while scrolling takes the row from the first cover to the last. The section
   is as tall as that takes: 0.75 pixels of scrolling for each pixel the row moves. */
const SIZE = {
  "--tile": "clamp(15rem, max(24vw, 30svh), 27rem)",
  height: `calc(${(1 + REST) * 100}svh + max(0px, ${COVERS.length} * var(--tile) - 100vw) * 0.75)`,
} as CSSProperties;

export function MusicSection() {
  return (
    <section id="music" className="relative bg-background" style={SIZE}>
      <LeanStrip
        once
        rest={REST}
        items={COVERS}
        wheel={false}
        /* Covers are square: the tallest tile shows all of one. */
        heights={[0.6, 1]}
        tileWidth="var(--tile)"
        inset={0}
        className="sticky! top-0 h-svh text-foreground"
      >
        <div className="flex flex-col gap-6 px-6 pb-[7svh] md:px-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="m-0 text-[clamp(2.25rem,min(10vw,13svh),4.5rem)] headline text-white lg:text-[clamp(3.5rem,min(6.3vw,14svh),8rem)]">
            <SoundTitle lines={["If I’m not coding,", "I’m probably listening."]} />
          </h2>
          <p className="m-0 max-w-[17rem] text-base leading-relaxed text-foreground/70">
            {COVERS.length} playlists of mine. Scroll or drag to see them all, and pick a cover to play it on Spotify.
          </p>
        </div>
      </LeanStrip>
    </section>
  );
}
