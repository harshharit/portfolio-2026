"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { type MotionValue, cubicBezier, motion, useMotionValue, useScroll, useTransform } from "framer-motion";

/* Where on the screen the title starts to come together and where it is complete, as part of the height. */
const START = 0.95;
const COMPLETE = 0.45;

/* The part of the way that one letter takes. The letters set off one after another. */
const LETTER = 0.45;
const EASE = cubicBezier(0.22, 1, 0.36, 1);

function Letter({ progress, start, above, children }: { progress: MotionValue<number>; start: number; above: boolean; children: string }) {
  const y = useTransform(progress, [start, start + LETTER], [above ? "-110%" : "110%", "0%"], { ease: EASE });
  return (
    <motion.span className="inline-block will-change-transform motion-reduce:transform-none!" style={{ y }}>
      {children}
    </motion.span>
  );
}

/* The text of a section title: its letters slide into their line with the scroll, in turns from
   above and from below, and back out again on the way up. */
export function ScrollTitle({ lines, after }: { lines: string[]; after?: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  const last = useTransform(progress, [0.8, 1], [0, 1]);

  /* Read from the screen, so that it also holds for a title in a section that stays put. */
  useEffect(() => {
    const read = () => {
      const at = box.current!.getBoundingClientRect().top / window.innerHeight;
      progress.set(Math.min(1, Math.max(0, (START - at) / (START - COMPLETE))));
    };
    read();
    const stop = scrollY.on("change", read);
    const observer = new ResizeObserver(read);
    observer.observe(document.documentElement);
    return () => {
      stop();
      observer.disconnect();
    };
  }, [progress, scrollY]);

  const longest = Math.max(...lines.map((line) => line.length));
  /* Each line sets off a little after the one above it. */
  const step = (1 - LETTER) / (longest - 1 + (lines.length - 1) * 2);

  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span ref={box} aria-hidden className="block">
        {lines.map((line, l) => (
          <span key={line} className="block whitespace-nowrap">
            {/* Crops above and below the line only, never the sides of a letter. */}
            <span className="inline-block align-top [clip-path:inset(0_-0.1em)]">
              {Array.from(line).map((letter, i) => (
                <Letter key={i} progress={progress} start={(i + l * 2) * step} above={i % 2 === 1}>
                  {letter}
                </Letter>
              ))}
            </span>
            {l === lines.length - 1 && after && (
              <motion.span className="motion-reduce:opacity-100!" style={{ opacity: last }}>
                {after}
              </motion.span>
            )}
          </span>
        ))}
      </span>
    </>
  );
}
