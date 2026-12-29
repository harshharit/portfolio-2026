"use client";

import { useEffect, useRef, useState } from "react";
import TechText from "@/components/TechText";

/* TechText for a section title. It draws on a canvas with a size in pixels and leaves 5% of
   the width free on the left; this gives it the title's own font size and takes that margin
   back, so it lines up with the other titles. The canvas is taller than the text, for the
   letters to be dragged around in, without taking more room on the page. */
export function TechHeading({ children }: { children: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState(0);

  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(() => setFontSize(parseFloat(getComputedStyle(el).fontSize)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span className="sr-only">{children}</span>
      <span ref={box} aria-hidden className="relative block h-[0.86em]">
        <span className="absolute -inset-y-[0.67em] -left-[5%] w-full">
          {fontSize > 0 && (
            <TechText
              text={children.toUpperCase()}
              fontSize={fontSize}
              fontWeight={900}
              letterSpacing={-0.05}
              align="left"
              accentColor="#b4cc6e"
              intro="metrics"
            />
          )}
        </span>
      </span>
    </>
  );
}
