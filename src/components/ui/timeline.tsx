// Built using Hyperiux Vault: https://vault.hyperiux.com
// Adapted: no image, items of any number passed in as a prop, sizes measured instead of fixed.
"use client";

import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrollTitle } from "@/components/scroll-title";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

export type TimelineItem = {
  id: string;
  title: string;
  subtitle: string;
  /** Small line above the title. */
  meta: ReactNode;
  /** Paragraphs, the first one brighter. */
  text: string[];
};

type TimelineProps = {
  id?: string;
  title: string;
  periodLabel: string;
  /** In order, from left to right. */
  items: TimelineItem[];
};

/* Where on the screen an item starts to appear and where it is complete, as part of the width. */
const APPEAR = 0.74;
const COMPLETE = 0.5;

/* Pins, slides sideways with the scroll, and draws its line, stems and texts on the way.
   On desktop and tablets the items take turns above and below the line. On phones there is
   no room for that: each has its heading above the line and its text below. */
export function Timeline({ id, title, periodLabel, items }: TimelineProps) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = section.current!;
    const view = stage.current!;
    const slider = track.current!;
    const rows = gsap.utils.toArray<HTMLElement>("[data-item]", slider);

    /* Every distance hangs on the size of the window, so all are read again on a refresh. */
    const slide = () => slider.offsetWidth - view.clientWidth;
    const hold = () => view.clientHeight * 0.3;
    const pinned = () => root.offsetHeight - view.clientHeight - hold();
    /* Scroll, counted from the moment the section pins, at which item i has slid to `part` of the width. */
    const when = (row: HTMLElement, part: number) =>
      ((row.offsetLeft - view.clientWidth * part) * pinned()) / slide();
    const from = (px: () => number) => () => `top+=${Math.round(px())} top`;

    const mm = gsap.matchMedia(root);

    mm.add("all", () => {
      gsap.fromTo(
        slider,
        { x: 0 },
        {
          x: () => -slide(),
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: from(pinned), scrub: true, invalidateOnRefresh: true },
        },
      );
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* The line reaches an item just as that item starts to appear. */
      let stops: number[] = [];
      let lengths: number[] = [];
      const draw = (at: number) => {
        const full = line.current!.offsetWidth;
        const next = stops.findIndex((stop) => at < stop);
        const length =
          next === 0 ? 0 : next < 0 ? full : gsap.utils.mapRange(stops[next - 1], stops[next], lengths[next - 1], lengths[next], at);
        gsap.set(line.current, { scaleX: length / full });
        gsap.set(head.current, { x: length });
      };
      const begin = () => -view.clientHeight * 0.85;
      ScrollTrigger.create({
        trigger: root,
        start: from(begin),
        end: from(pinned),
        onRefresh: (self) => {
          const left = line.current!.offsetLeft;
          stops = [begin(), ...rows.map((row) => when(row, APPEAR)), pinned()];
          lengths = [0, ...rows.map((row) => row.offsetLeft - left), line.current!.offsetWidth];
          draw(begin() + self.progress * (pinned() - begin()));
        },
        onUpdate: (self) => draw(begin() + self.progress * (pinned() - begin())),
      });

      const splits = rows.map((row) => {
        const scrollTrigger = () => ({
          trigger: root,
          start: from(() => when(row, APPEAR)),
          end: from(() => when(row, COMPLETE)),
          scrub: true,
        });
        gsap
          .timeline({ scrollTrigger: scrollTrigger(), defaults: { ease: "none", duration: 0.45 } })
          .from(row.querySelector("[data-stem]"), { scaleY: 0 })
          .from(row.querySelector("[data-dot]"), { scale: 0 }, "<0.3");

        /* Split anew when the lines break differently. The old tween goes: had SplitText kept
           its progress, a text could stay shown before its turn. */
        let reveal: gsap.core.Tween | undefined;
        const drop = () => {
          reveal?.scrollTrigger?.kill();
          reveal?.kill();
        };
        const split = SplitText.create(row.querySelectorAll("[data-text]"), {
          type: "lines",
          mask: "lines",
          aria: "none",
          autoSplit: true,
          onSplit: (self) => {
            drop();
            reveal = gsap.fromTo(
              self.lines,
              { yPercent: 110 },
              { yPercent: 0, duration: 1, stagger: 0.09, ease: "power2.out", scrollTrigger: scrollTrigger() },
            );
          },
        });
        return () => {
          drop();
          split.revert();
        };
      });
      return () => splits.forEach((undo) => undo());
    });

    return () => mm.revert();
  }, [items]);

  return (
    <section
      ref={section}
      id={id}
      aria-label={title}
      /* The height is the way it slides, times --slow, plus a pause at the end. */
      className="relative h-[calc(130svh+(var(--track)-100vw)*var(--slow))] bg-background text-foreground [--intro:88vw] [--item:86vw] [--rest:7vw] [--slow:1.35] [--step:88vw] md:[--intro:64vw] md:[--item:62vw] md:[--rest:10vw] md:[--step:50vw] lg:[--intro:46vw] lg:[--item:46vw] lg:[--slow:1.7] lg:[--step:40vw] xl:[--intro:44vw] xl:[--item:42vw] xl:[--step:38vw]"
      style={
        { "--track": `calc(var(--intro) + var(--step) * ${items.length - 1} + var(--item) + var(--rest))` } as CSSProperties
      }
    >
      <div ref={stage} className="sticky top-0 flex h-svh items-center overflow-hidden pt-20 pb-6 md:pb-10">
        <div
          ref={track}
          className="relative h-full max-h-[30rem] w-(--track) shrink-0 will-change-transform [--line:10rem] md:max-h-[50rem] md:[--line:50%]"
        >
          <div className="absolute inset-y-0 left-6 w-[calc(var(--intro)-1.5rem)] md:left-14 md:w-[calc(var(--intro)-3.5rem)]">
            <h2 className="absolute bottom-[calc(100%-var(--line)+1.5rem)] m-0 text-[clamp(2.25rem,min(10vw,13svh),4.5rem)] headline text-white md:top-0 md:bottom-auto lg:text-[clamp(3.5rem,min(6.3vw,14svh),8rem)]">
              <ScrollTitle lines={[title]} />
            </h2>
            <p className="absolute top-[calc(var(--line)+1.5rem)] m-0 text-base text-foreground/60 tabular-nums md:text-lg">
              {periodLabel}
            </p>
          </div>

          <div ref={line} aria-hidden className="absolute top-(--line) -right-4 left-6 h-px origin-left bg-[#b4cc6e] md:left-14" />
          <span aria-hidden className="absolute top-(--line) left-6 size-2.5 -translate-1/2 rounded-full bg-[#b4cc6e] md:left-14" />
          <span
            ref={head}
            aria-hidden
            className="absolute top-[calc(var(--line)-0.3125rem)] left-[calc(1.5rem-0.3125rem)] size-2.5 rounded-full bg-[#b4cc6e] motion-reduce:hidden md:left-[calc(3.5rem-0.3125rem)]"
          />

          <ol className="m-0 list-none p-0">
            {items.map((item, i) => {
              const above = i % 2 === 0;
              return (
                <li
                  key={item.id}
                  data-item
                  className={cn(
                    "absolute inset-y-0 grid w-(--item) grid-rows-[var(--line)_minmax(0,1fr)] pr-6 pl-5 md:flex md:h-1/2 md:flex-col md:pr-0 md:pl-[clamp(1.5rem,2.6vw,2.75rem)]",
                    above ? "md:top-0 md:bottom-auto" : "md:top-1/2 md:bottom-auto md:justify-end",
                  )}
                  style={{ left: `calc(var(--intro) + var(--step) * ${i})` }}
                >
                  <span
                    data-stem
                    aria-hidden
                    className={cn(
                      "absolute top-0 left-0 h-(--line) w-px origin-bottom bg-[#b4cc6e] md:h-full",
                      !above && "md:origin-top",
                    )}
                  />
                  <span
                    data-dot
                    aria-hidden
                    className={cn("absolute top-0 -left-[0.4375rem] size-3.5 rounded-full bg-[#b4cc6e]", !above && "md:top-auto md:bottom-0")}
                  />

                  <div className="self-end pb-5 md:self-auto md:pb-0">
                    <div data-text className="text-sm text-foreground/60 tabular-nums">
                      {item.meta}
                    </div>
                    <h3
                      data-text
                      className="m-0 mt-1.5 font-heading text-[clamp(1.625rem,min(3.2vw,5.2svh),3rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-white"
                    >
                      {item.title}
                    </h3>
                    <p data-text className="m-0 mt-0.5 text-base font-medium text-[#b4cc6e] lg:text-lg">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="grid content-start gap-3 pt-5 md:pt-[min(1rem,2svh)] lg:gap-[min(0.75rem,1.4svh)]">
                    {item.text.map((text, n) => (
                      <p
                        key={n}
                        data-text
                        className={cn(
                          "m-0 max-w-[58ch] text-[clamp(0.8125rem,3.9vw,0.9375rem)] leading-[1.5] lg:text-[clamp(0.875rem,min(1.12vw,2.1svh),1.0625rem)]",
                          n === 0 ? "text-foreground" : "text-foreground/65",
                        )}
                      >
                        {text}
                      </p>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
