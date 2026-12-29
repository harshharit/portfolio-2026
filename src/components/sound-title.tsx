"use client";

import { Fragment, useEffect, useRef } from "react";

/* The letters rise while the top of the section passes this part of the screen, given as shares
   of its height. Below 0 the section already stands still. */
const START = 0.4;
const COMPLETE = -0.15;

/* The part of the way that one letter takes. The letters set off one after another. */
const LETTER = 0.4;

/* How far around the mouse the letters move, as a multiple of the letter size. */
const REACH = 1.9;

const WHITE = [255, 255, 255];
const GREEN = [180, 204, 110];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* Shoots a little past its height and settles, like the bar of an equalizer. */
const rise = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/* A section title whose letters act like the bars of an equalizer: they rise with the scroll,
   and dance in green around the mouse. */
export function SoundTitle({ lines }: { lines: string[] }) {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current!;
    const section = el.closest("section")!;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-letter]"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = { x: 0, y: 0, over: false };
    const levels = letters.map(() => 0);
    let places: { x: number; y: number }[] = [];
    let size = 1;
    let progress = 1;
    let raf = 0;
    let last = 0;

    const measure = () => {
      size = parseFloat(getComputedStyle(el).fontSize);
      /* Upright from the word, as the letters themselves change height. */
      places = letters.map((letter) => {
        const { left, width } = letter.getBoundingClientRect();
        const word = letter.parentElement!.getBoundingClientRect();
        return { x: left + width / 2, y: word.top + word.height / 2 };
      });
    };

    const draw = (now: number) => {
      letters.forEach((letter, i) => {
        const start = (i / (letters.length - 1)) * (1 - LETTER);
        const t = still.matches ? 1 : clamp((progress - start) / LETTER);
        const beat = 0.5 + 0.3 * Math.sin(now * 0.011 + i * 1.9) + 0.2 * Math.sin(now * 0.019 + i * 0.7);
        const bar = still.matches ? 1 : 1 + levels[i] * (0.4 + 0.75 * beat - 1);
        const green = Math.max(levels[i], 1 - t);
        letter.style.transform = t === 1 && levels[i] === 0 ? "" : `scaleY(${(rise(t) * bar).toFixed(3)})`;
        letter.style.color = green === 0 ? "" : `rgb(${WHITE.map((c, n) => Math.round(c + (GREEN[n] - c) * green)).join(" ")})`;
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const ease = 1 - Math.exp((-Math.min(50, now - last) / 1000) * 12);
      last = now;
      letters.forEach((_, i) => {
        const near = mouse.over ? clamp(1 - Math.hypot(mouse.x - places[i].x, mouse.y - places[i].y) / (size * REACH)) : 0;
        const target = near * near * (3 - 2 * near);
        levels[i] += (target - levels[i]) * ease;
        if (target === 0 && levels[i] < 0.004) levels[i] = 0;
      });
      draw(now);
      if (mouse.over || levels.some((level) => level > 0)) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const scroll = () => {
      const at = section.getBoundingClientRect().top / window.innerHeight;
      const next = clamp((START - at) / (START - COMPLETE));
      if (mouse.over) measure();
      if (next === progress) return;
      progress = next;
      if (!raf) draw(performance.now());
    };

    const move = (e: PointerEvent) => {
      if (!mouse.over) measure();
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.over = true;
      wake();
    };
    const leave = () => {
      mouse.over = false;
    };

    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    /* A finger only touches: a tap makes the letters dance for as long as it lasts. */
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointermove", move);
    for (const end of ["pointerleave", "pointercancel"]) el.addEventListener(end, leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointermove", move);
      for (const end of ["pointerleave", "pointercancel"]) el.removeEventListener(end, leave);
    };
  }, []);

  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span ref={box} aria-hidden className="block cursor-default select-none">
        {lines.map((line, l) => (
          <Fragment key={line}>
            {l > 0 && (
              <>
                {" "}
                <br className="hidden md:block" />
              </>
            )}
            {line.split(" ").map((word, w) => (
              <Fragment key={w}>
                {w > 0 && " "}
                <span className="inline-block whitespace-nowrap">
                  {Array.from(word).map((letter, i) => (
                    <span key={i} data-letter className="inline-block origin-[50%_90%]">
                      {letter}
                    </span>
                  ))}
                </span>
              </Fragment>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  );
}
