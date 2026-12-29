"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useIsPresent, type Variants } from "framer-motion";
import { TextDisperse } from "@/components/ui/text-disperse";

// Soft curve, no overshoot.
const EASE = [0.22, 1, 0.36, 1] as const;

const wordVariants: Variants = {
  hidden: { y: "120%" },
  shown: (delay: number) => ({ y: "0%", transition: { duration: 0.85, ease: EASE, delay } }),
  gone: (delay: number) => ({
    y: "-120%",
    transition: { duration: 0.45, ease: [0.64, 0, 0.78, 0], delay: delay / 2 },
  }),
};

function HeadlineLine({ text, reduced }: { text: string; reduced: boolean }) {
  const present = useIsPresent();
  /* The words rise out of a crop. While a line stands still the crop has to be off, or it
     would cut the letters when they disperse on hover; on the way out it comes back. */
  const [settled, setSettled] = useState(false);
  const open = reduced || (present && settled);

  return (
    <motion.span
      className="block whitespace-nowrap"
      initial={reduced ? false : "hidden"}
      animate="shown"
      exit={reduced ? undefined : "gone"}
      onAnimationComplete={(name) => {
        if (name === "shown") setSettled(true);
      }}
    >
      {text.split(" ").map((word, i) => (
        <span
          key={i}
          className="inline-block not-last:mr-[0.24em]"
          style={{ clipPath: open ? "none" : "inset(0 -0.1em -0.1em)" }}
        >
          <motion.span className="inline-block" custom={0.05 + i * 0.08} variants={wordVariants}>
            <TextDisperse className="cursor-default text-[1em]">{word}</TextDisperse>
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

interface RotatingHeadlineProps {
  /** Shown one at a time, in this order. */
  items: string[];
  /** Milliseconds each one stays, its entrance included. */
  interval?: number;
  reduced?: boolean;
}

/* One line that changes on a timer. It waits while the pointer is on it, so a word never
   leaves while someone is playing with its letters. */
export function RotatingHeadline({ items, interval = 4000, reduced = false }: RotatingHeadlineProps) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered || items.length < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), interval);
    return () => window.clearTimeout(id);
  }, [index, hovered, items.length, interval]);

  return (
    <span
      className="block w-fit"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <AnimatePresence mode="wait">
        <HeadlineLine key={index} text={items[index]} reduced={reduced} />
      </AnimatePresence>
    </span>
  );
}
