"use client";

import { type ReactNode, useRef } from "react";
import { type MotionValue, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import SideRays from "@/components/SideRays";
import { PROJECTS } from "@/lib/projects";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Part of the headline: rises into place when the page opens, then moves sideways with the scroll. */
function Piece({ x, delay, className, children }: { x: MotionValue<string>; delay: number; className?: string; children: ReactNode }) {
  return (
    <motion.span aria-hidden className={cn("block will-change-transform", className)} style={{ x }}>
      {/* The padding, cancelled by the margin, keeps the comma inside the crop. */}
      <span className="-my-[0.16em] block overflow-clip py-[0.16em]">
        <motion.span
          className="block whitespace-nowrap"
          initial={{ y: "135%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.1, ease: EASE, delay }}
        >
          {children}
        </motion.span>
      </span>
    </motion.span>
  );
}

/* Holds still for a moment while its two lines slide apart, the first to the left and the
   second to the right, then scrolls away. */
export function IntroHero() {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["0vw", reduced ? "0vw" : "-125vw"]);
  const right = useTransform(scrollYProgress, [0, 1], ["0vw", reduced ? "0vw" : "125vw"]);
  const fade = useTransform(scrollYProgress, [0.04, 0.3], [1, reduced ? 1 : 0]);

  /* Once faded out, the small links can't be clicked or tabbed to by accident. */
  const visibility = useTransform(fade, (v) => (v === 0 ? "hidden" : "visible"));

  const appear = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <section ref={section} className="relative h-[135svh] bg-background text-foreground motion-reduce:h-svh">
      <div className="sticky top-0 isolate flex h-svh items-center justify-center overflow-hidden">
        {/* Light from the top right, behind the text. It fades out towards the bottom, where
            the next section begins. Drawn at half resolution: it is soft anyway, and the page
            stays smooth. */}
        <div aria-hidden className="absolute inset-0 -z-10 mask-[linear-gradient(#000_55%,transparent)]">
          <SideRays rayColor1="#b4cc6e" rayColor2="#eaeddd" blend={0.35} origin="top-right" maxDevicePixelRatio={0.5} />
        </div>

        <h1 className="sr-only">Hey, I&rsquo;m Harsh</h1>
        <div className="grid gap-x-[0.2em] gap-y-[0.05em] text-[min(24vw,17svh)] headline text-white md:-translate-y-[4svh] md:grid-cols-[auto_auto] md:text-[min(14.2vw,29svh)]">
          <Piece x={left} delay={0.1}>
            Hey,
          </Piece>
          <Piece x={left} delay={0.18} className="justify-self-end md:justify-self-start">
            I&rsquo;m
            {/* The logo, as in src/app/icon.svg. A portrait can take its place, as an image that fills the tile. */}
            <span className="ml-[0.13em] inline-block h-[0.7em] w-[0.56em] overflow-hidden bg-[#b4cc6e] align-baseline">
              <svg viewBox="0 0 64 64" className="size-full text-[#07080a]">
                <path fill="currentColor" d="M8 16h12v12h8V16h12v32H28V36h-8v12H8z M46 16h11l-4 12h-8z" />
              </svg>
            </span>
          </Piece>
          <Piece x={right} delay={0.3} className="md:col-start-2 md:row-start-2">
            Harsh&rsquo;
          </Piece>
          <motion.div
            className="mt-4 self-end font-sans text-base leading-none font-medium tracking-normal text-foreground normal-case md:col-start-1 md:row-start-2 md:mt-0 md:pb-[0.35em]"
            style={{ opacity: fade, visibility }}
          >
            <motion.a
              {...appear(0.8)}
              href="#projects"
              className="inline-block whitespace-nowrap tabular-nums transition-colors duration-300 hover:text-[#b4cc6e] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              ( {String(PROJECTS.length).padStart(2, "0")} projects )
            </motion.a>
          </motion.div>
        </div>

        <motion.div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-8 md:inset-x-8 md:bottom-8" style={{ opacity: fade, visibility }}>
          <motion.p {...appear(0.9)} className="m-0 max-w-[40ch] text-base leading-[1.35] font-medium tracking-[-0.02em] text-pretty md:text-lg">
            Harsh is a full stack developer from Noida, India, building modern web apps with a focus on performance and design.
          </motion.p>
          <motion.a
            {...appear(1)}
            href="#about"
            className="hidden shrink-0 leading-none font-medium transition-colors duration-300 hover:text-[#b4cc6e] focus-visible:outline-2 focus-visible:outline-offset-4 md:block"
          >
            Scroll down
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
