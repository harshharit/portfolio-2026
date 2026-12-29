"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useClock } from "@/lib/use-clock";
import { FlipLinks, type FlipLinkItem } from "@/components/ui/flip-links";

const EMAIL = "harshharit20@gmail.com";
const RESUME = "/Harsh_s_Resume.pdf";
const LINKS: FlipLinkItem[] = [
  { label: "LinkedIn", href: "https://linkedin.com/in/harshharit" },
  { label: "GitHub", href: "https://github.com/harshharit" },
  { label: "Instagram", href: "https://instagram.com/harshharitt" },
];

/* Set when the site is built, in next.config.ts. */
const UPDATED = process.env.NEXT_PUBLIC_UPDATED ?? "";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });

function LocalTime() {
  const time = useClock(clock, "--:--:--");
  return <span className="tabular-nums">{time} IST</span>;
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(EMAIL).then(() => setCopied(true), () => {})}
      className="flex w-fit shrink-0 cursor-pointer items-baseline gap-4 rounded-full border border-black/25 px-6 py-3.5 text-lg tracking-[-0.02em] transition-colors duration-300 hover:border-black focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-black md:px-8 md:py-5 md:text-2xl max-[359px]:gap-2 max-[359px]:px-4 max-[359px]:text-base"
    >
      {EMAIL}
      <span aria-live="polite" className="w-12 text-left text-sm tracking-normal text-black/60">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

function DownloadResume() {
  return (
    <a
      href={RESUME}
      download="Harsh-Harit-Resume.pdf"
      className="group flex w-fit shrink-0 items-center gap-3 rounded-full border border-[#07080a] bg-[#07080a] px-6 py-3.5 text-lg tracking-[-0.02em] text-white transition-colors duration-300 hover:bg-white hover:text-[#07080a] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-black md:px-8 md:py-5 md:text-2xl"
    >
      Download resume
      <ArrowDown aria-hidden className="size-[1em] transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" />
    </a>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-black/60">{label}</dt>
      <dd className="m-0 mt-1.5">{children}</dd>
    </div>
  );
}

/* A full-screen footer that slides up over the page, which holds still underneath it
   (see PageContent). */
export function SiteFooter() {
  const footer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const still = !!useReducedMotion();
  const [shown, setShown] = useState(false);

  const { scrollY } = useScroll();
  const end = useMotionValue(1e9);
  const height = useMotionValue(1);
  const run = useMotionValue(0);
  const radius = useMotionValue(1);

  useEffect(() => {
    const el = footer.current;
    if (!el) return;
    const measure = () => {
      height.set(el.offsetHeight);
      end.set(document.documentElement.scrollHeight - window.innerHeight);
      if (track.current && ball.current) {
        run.set(track.current.offsetWidth - ball.current.offsetWidth);
        radius.set(ball.current.offsetWidth / 2);
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [end, height, radius, run]);

  /* 0 as the footer starts to rise, 1 once all of it shows. */
  const open = useTransform([scrollY, end, height], ([y, e, h]: number[]) => Math.min(1, Math.max(0, 1 - (e - y) / h)));
  useMotionValueEvent(open, "change", (v) => {
    if (v > 0.3) setShown(true);
  });

  /* The button rolls along the line without slipping, and lands the right way up. */
  const rolled = useTransform(open, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.6) / 0.39));
    return still ? 1 : 1 - (1 - t) ** 2;
  });
  const x = useTransform([rolled, run], ([r, d]: number[]) => (r - 1) * d);
  const rotate = useTransform([x, radius], ([d, r]: number[]) => (d / r) * (180 / Math.PI));

  return (
    <footer
      id="contact"
      ref={footer}
      className="relative z-10 flex min-h-svh flex-col justify-between gap-8 overflow-x-clip bg-white px-6 pt-22 pb-6 text-[#07080a] md:px-14 md:pt-[min(6rem,11svh)] md:pb-8"
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* The one title in the text font. Raised a little, so its letters line up with the links. */}
        <h2 className="relative -top-[0.045em] m-0 text-[clamp(min(3.25rem,14vw),min(9vw,15svh),9rem)] headline font-sans! font-extrabold! lg:text-[clamp(3rem,min(7vw,11.5svh),7.5rem)]">Let&rsquo;s talk.</h2>
        <FlipLinks links={LINKS} shown={shown || still} className="gap-[0.16em] text-[min(13.5vw,9svh)] lg:text-[clamp(3rem,min(7vw,11.5svh),7.5rem)]" />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-0">
        <div className="flex shrink-0 flex-col gap-3 lg:flex-row">
          <CopyEmail />
          <DownloadResume />
        </div>
        <div ref={track} className="relative flex min-w-0 flex-1 items-center">
          <motion.span aria-hidden className="absolute inset-x-0 top-1/2 h-px origin-left bg-black/25" style={{ scaleX: rolled }} />
          <motion.div ref={ball} className="relative ml-auto size-[clamp(6.75rem,min(18vw,22svh),13rem)] lg:size-[clamp(8rem,min(14vw,22svh),13rem)] shrink-0" style={{ x, rotate }}>
            <a
              href={`mailto:${EMAIL}`}
              className="grid size-full place-items-center rounded-full bg-[#b4cc6e] text-base font-medium tracking-[-0.02em] transition-[scale,background-color,color] duration-500 ease-out hover:scale-105 hover:bg-[#07080a] hover:text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-black motion-reduce:transition-none lg:text-xl"
            >
              Get in touch
            </a>
          </motion.div>
        </div>
      </div>

      <div className="flex flex-col gap-5 text-sm md:flex-row md:items-end md:justify-between">
        <dl className="m-0 flex flex-wrap gap-x-9 gap-y-4 md:gap-x-12">
          <Detail label="Last updated">{UPDATED}</Detail>
          <Detail label="Local time">
            <LocalTime />
          </Detail>
          <Detail label="Built with">Next.js &amp; Framer Motion</Detail>
        </dl>
        <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:gap-2">
          <a href="#home" className="order-last py-1 whitespace-nowrap underline-offset-4 hover:underline md:order-first">
            Back to top <span aria-hidden>↑</span>
          </a>
          <p className="m-0 text-xs text-black/60 md:text-sm">© {UPDATED.slice(-4)} Harsh Harit. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
