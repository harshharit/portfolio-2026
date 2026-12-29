"use client";

import { motion, useMotionValue, useScroll, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Lens } from "@/components/ui/lens";
import type { Capture } from "@/lib/captures";

/* As in Skiper 30: next to the screen, columns 1 and 3 drift up and 2 and 4 drift down, each at its own
   pace, behind a wall that slides past and cuts them off with straight edges.
   from, to: how far the leading photo is inside the screen when the wall fills it, and the trailing one
   when the wall is about to leave, as a share of the screen's height. Never 0, so that every photo is
   seen whole for a while. Chosen together, so that the four columns never line up into a grid on the way:
   with photos all of one shape, small changes here can make them. */
const DRIFT = [
  { up: true, from: 0.18, to: 0.06 },
  { up: false, from: 0.3, to: 0.21 },
  { up: true, from: 0.14, to: 0.26 },
  { up: false, from: 0.1, to: 0.24 },
];
/* The quickest column moves half as fast as the page scrolls, as in the original. */
const QUICKEST = 0.52;

type Path = { up: boolean; at: number; pace: number };
type Layout = { screen: number; height: number; paths: Path[] };

export function ParallaxGallery({ title, columns }: { title: string; columns: Capture[][] }) {
  const wall = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  /* The title comes into focus as it arrives. */
  const { scrollYProgress: arriving } = useScroll({ target: heading, offset: ["start end", "start 0.55"] });
  const filter = useTransform(() => {
    const blur = (1 - arriving.get()) * 22;
    return blur < 0.1 ? "none" : `blur(${blur.toFixed(1)}px)`;
  });
  const opacity = useTransform(arriving, [0, 0.7], [0, 1]);

  const layout = useMotionValue<Layout | null>(null);
  const { scrollY } = useScroll();

  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      if (still.matches) {
        el.style.height = "";
        layout.set(null);
        return;
      }
      const pairs = [...el.children] as HTMLElement[];
      const stacked = getComputedStyle(pairs[0]).flexDirection === "column";
      const all = stacked ? pairs : pairs.flatMap((pair) => [...pair.children] as HTMLElement[]);
      const screen = document.documentElement.clientHeight;
      const travels = all.map(({ offsetHeight }, i) =>
        Math.max(0.25 * screen, offsetHeight - screen + (DRIFT[i].from + DRIFT[i].to) * screen),
      );
      /* Tall enough for the column with the longest way to go. */
      const open = Math.max(...travels) / QUICKEST;
      el.style.height = `${screen + open}px`;
      const paths = travels.map((travel, i) => {
        const { up, from } = DRIFT[i];
        return { up, pace: travel / open, at: up ? from * screen : (1 - from) * screen - all[i].offsetHeight };
      });
      layout.set({ screen, height: screen + open, paths: stacked ? [paths[0], paths[0], paths[1], paths[1]] : paths });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    for (const photo of el.querySelectorAll("img")) observer.observe(photo);
    still.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      still.removeEventListener("change", measure);
    };
  }, [layout]);

  /* How far the page has scrolled since the wall's top edge came in, and where that edge is now. The two
     part ways while the page is held still under the footer: there the columns keep drifting. */
  const pass = useTransform(() => {
    const scrolled = scrollY.get();
    const now = layout.get();
    const el = wall.current;
    const page = el?.closest("main");
    if (!now || !el || !page?.parentElement) return null;
    const top = el.getBoundingClientRect().top;
    const start = top - page.getBoundingClientRect().top + page.parentElement.getBoundingClientRect().top + scrolled;
    const since = Math.min(now.height + now.screen, Math.max(0, scrolled + now.screen - start));
    return { top: Math.min(now.screen, Math.max(-now.height, top)), since, layout: now };
  });

  return (
    <>
      <div className="px-6 pt-[26svh] pb-[9svh] md:px-14">
        <motion.h2
          ref={heading}
          style={{ filter, opacity }}
          className="m-0 text-right text-[clamp(2.25rem,min(10vw,13svh),4.5rem)] headline text-white lg:text-[clamp(3.5rem,min(6.3vw,14svh),8rem)] motion-reduce:opacity-100! motion-reduce:filter-none!"
        >
          {title}
        </motion.h2>
      </div>
      <div ref={wall} className="flex items-start gap-[max(2vw,0.625rem)] overflow-clip px-[max(2vw,0.625rem)]">
        {[0, 2].map((i) => (
          <div
            key={i}
            className="flex min-w-0 flex-1 flex-col gap-[max(2vw,0.625rem)] landscape:flex-row landscape:items-start"
          >
            <Column photos={columns[i]} index={i} pass={pass} />
            <Column photos={columns[i + 1]} index={i + 1} pass={pass} />
          </div>
        ))}
      </div>
    </>
  );
}

type ColumnProps = {
  photos: Capture[];
  index: number;
  pass: MotionValue<{ top: number; since: number; layout: Layout } | null>;
};

function Column({ photos, index, pass }: ColumnProps) {
  const y = useTransform(() => {
    const now = pass.get();
    if (!now) return 0;
    const { up, at, pace } = now.layout.paths[index];
    const onScreen = at + (up ? -1 : 1) * pace * (now.since - now.layout.screen);
    return onScreen - now.top;
  });
  return (
    <motion.div
      style={{ y }}
      className="flex min-w-0 flex-col gap-[max(2vw,0.625rem)] will-change-transform landscape:flex-1"
    >
      {photos.map(({ src, alt }) => (
        <Lens
          key={src.src}
          detail={
            <Image src={src} alt="" loading="eager" sizes="(orientation: landscape) 46vw, 94vw" className="block h-auto w-full" />
          }
        >
          <Image
            src={src}
            alt={alt}
            placeholder="blur"
            sizes="(orientation: landscape) 23vw, 47vw"
            className="block h-auto w-full"
          />
        </Lens>
      ))}
    </motion.div>
  );
}

/**
 * Adapted from Skiper 30 Parallax_002, React + framer motion
 * Inspired by and adapted from https://www.siena.film/films/my-project-x
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
