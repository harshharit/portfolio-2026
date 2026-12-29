"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import { RotatingHeadline } from "@/components/ui/rotating-headline";

/* A hero with a lamp in it. The frame shows a charred, black branch, and
   wherever the light falls the same branch comes back covered in moss and
   small wildflowers.

   Two photos of the same branch lie on top of each other, framed pixel for
   pixel the same. A radial mask on the upper one is the beam. Only the mask
   moves, never the images: a mask is one property, and the browser can hand
   it to the compositor.

   The beam does not wait for a pointer. Until somebody moves, it wanders
   along the branch on a slow path of its own, so the section shows what it
   is on a phone and on a preview card too. The path is written in image
   coordinates and mapped through object-cover every frame, so it stays on
   the wood at any width; on a narrow screen it only travels the part of the
   branch that is in view. After the first touch it follows and stays
   followed: a beam that snaps back to its own circuit while you are
   steering it feels broken.

   Position comes in as CSS variables, written straight to the node. Two
   numbers per frame through React state would be sixty renders a second.

   The headline sinks a little into the dark towards the edges of the frame,
   the way the lamp light would fall off.

   Everything arrives from the direction it belongs to: the headline rises
   word by word out of its own crop, the paragraph comes from the left.
   Under reduced motion all of it is there at once and the beam parks on the
   flowers.

   The studio and its orchards are invented. */

const GROUND = "#07080a";

const CHARRED = "/hero/branch-charred.webp";
const CHARRED_SET = undefined;
const BLOOM = "/hero/branch-bloom.webp";
const BLOOM_SET = undefined;
/* Both photos share this aspect ratio, needed to map image points onto the stage. */
const IMAGE_RATIO = 2720 / 1536;

/* The upper side of the flowering wood, where the flowers sit, measured on
   the photo (0 to 1 on both axes), from the lower left up to the right. */
const BRANCH: [number, number][] = [
  [0.16, 0.78],
  [0.3, 0.67],
  [0.42, 0.56],
  [0.52, 0.44],
  [0.62, 0.34],
  [0.74, 0.31],
  [0.86, 0.26],
];
/* Where the beam rests before anyone moves and under reduced motion: on the
   densest flowers, just right of the headline. */
const REST: [number, number] = [0.58, 0.37];

const HEADLINE = ["It was firewood.", "Now it flowers."];
const DESCRIPTION =
  "Brindille collects fire-blackened branches from old orchards and plants them with living moss and wildflowers. A piece stays in flower for about six weeks with a weekly mist.";

/* The beam: full strength in the middle, then several soft steps out to
   nothing. A hard circle looks like a hole cut out, not like light. */
const BEAM =
  "radial-gradient(circle var(--r, 0px) at var(--sx,50%) var(--sy,44%), #000 0%, #000 32%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.36) 70%, rgba(0,0,0,0.1) 86%, transparent 100%)";

/* The headline is brightest where it faces the beam (its lower right) and
   sinks into the dark towards the outer frame. Never below half strength, so
   every word still reads. */
const HEADLINE_FADE =
  "radial-gradient(125% 150% at 80% 85%, #000 36%, rgba(0,0,0,0.78) 62%, rgba(0,0,0,0.5) 100%)";

const STYLES = `
/* The extra block at the bottom right: tablets and up. The height keeps it off phones held sideways. */
.spotlight-hero .spotlight-aside { display: none; }
@media (min-width: 768px) and (min-height: 600px) {
  .spotlight-hero .spotlight-aside { display: block; width: clamp(18.5rem, 32vw, 24rem); }
}
/* Laptop heights: tighter spacing and a headline that also follows the height, so the
   text stays on the first screen. */
@media (max-height: 820px) and (min-width: 768px) {
  .spotlight-hero .spotlight-layout { padding-top: 36px; padding-bottom: 36px; }
  .spotlight-hero .spotlight-heading { padding: 52px 0 28px; }
  .spotlight-hero .spotlight-heading h1 { font-size: clamp(2.25rem, min(6vw, 9.5vh), 5.2rem); }
}
@media (max-height: 600px) and (min-width: 560px) {
  .spotlight-hero .spotlight-layout { padding: 18px 32px; }
  .spotlight-hero .spotlight-heading { padding: 50px 0 14px; }
  .spotlight-hero .spotlight-heading h1 { font-size: clamp(30px,5vw,54px); }
  .spotlight-hero .spotlight-layout p { font-size: 13px; max-width: 45ch; line-height: 1.45; }
}

`;

// Soft curve, no overshoot.
const EASE = [0.22, 1, 0.36, 1] as const;

/* Height of the branch at a point along it, straight lines between the measured points. */
function branchY(x: number) {
  if (x <= BRANCH[0][0]) return BRANCH[0][1];
  for (let i = 1; i < BRANCH.length; i++) {
    const [x1, y1] = BRANCH[i];
    if (x <= x1) {
      const [x0, y0] = BRANCH[i - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return BRANCH[BRANCH.length - 1][1];
}

export interface SpotlightRevealHeroProps {
  /** Small opening line above the headline, read as part of it. */
  intro?: string;
  /** Shown one at a time; the headline moves on to the next by itself. */
  headline?: string[];
  /** Milliseconds each headline stays. */
  headlineInterval?: number;
  description?: string;
  /** Sits at the bottom right, on tablets and larger screens only. */
  aside?: ReactNode;
  charredImage?: string;
  bloomImage?: string;
  charredSrcSet?: string;
  bloomSrcSet?: string;
  imageAspectRatio?: number;
  spotlightSize?: number;
  speed?: number;
}
export function SpotlightRevealHero({ intro, headline = HEADLINE, headlineInterval = 4000, description = DESCRIPTION, aside, charredImage = CHARRED, bloomImage = BLOOM, charredSrcSet, bloomSrcSet, imageAspectRatio = IMAGE_RATIO, spotlightSize = 1, speed = 1 }: SpotlightRevealHeroProps = {}) {
  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  /* Target and actual kept apart: the inertia lies in between, and it is what makes the
     cone feel heavy instead of stuck to the cursor. Both in stage fractions. */
  const target = useRef({ x: 0.58, y: 0.37 });
  const current = useRef({ x: 0.58, y: 0.37 });
  const grabbed = useRef(false);
  const start = useRef<number | null>(null);
  /* The run-in waits for the flowering photo: a beam that grows over nothing is over
     before there is anything to see in it. */
  const bloomLoaded = useRef(false);
  const bloomImg = useRef<HTMLImageElement>(null);
  /* Size of the stage. As a ref, not as state: the value is needed in every frame and
     must not re-render anything. */
  const size = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      size.current = { w: entry.contentRect.width, h: entry.contentRect.height };
    });
    observer.observe(el);
    // Already decoded from the cache before React attached onLoad.
    if (bloomImg.current?.complete && bloomImg.current.naturalWidth > 0) {
      bloomLoaded.current = true;
    }
    return () => observer.disconnect();
  }, []);

  /* The frame loop only does work while the component is on screen.

     framer's useAnimationFrame runs in every frame of the document, whether
     anyone can see the result or not. The hook has to be called
     unconditionally, so the guard sits in the body: the loop keeps ticking,
     but it stops touching the DOM. */
  const viewRef = useRef<HTMLElement>(null);
  const inView = useInView(viewRef, { amount: 0.05 });
  useAnimationFrame((t) => {
    if (!inView) return;
    const el = stage.current;
    const { w, h } = size.current;
    if (!el || !w || !h) return;

    /* object-cover with the image centred: the photo is scaled until it covers the stage,
       the overflow is split evenly on both sides. */
    const shownW = Math.max(w, h * imageAspectRatio);
    const shownH = shownW / imageAspectRatio;
    const offX = (w - shownW) / 2;
    const offY = (h - shownH) / 2;
    const toStage = (xi: number, yi: number) => ({
      x: (offX + xi * shownW) / w,
      y: (offY + yi * shownH) / h,
    });

    if (!reduced && start.current === null) {
      if (!bloomLoaded.current) return;
      start.current = t;
    }

    /* The light goes on: the cone grows out of nothing and travels in from the left as it
       does. That is the entrance of the section itself, everything else in the picture only
       follows after. Under reduced motion it is there at once. */
    const run =
      reduced || start.current === null
        ? 1
        : Math.max(0, Math.min(1, (t - start.current - 250) / 1600));
    const e = 1 - Math.pow(1 - run, 3);
    const full = Math.max(190, Math.min(400, w * 0.27)) * Math.max(0.25, spotlightSize);

    if (reduced && !grabbed.current) {
      const rest = toStage(REST[0], REST[1]);
      target.current.x = rest.x;
      target.current.y = rest.y;
    } else if (!grabbed.current) {
      /* Along the branch, only over the part of it that is in view: on a phone the stage
         is a tall slit out of the middle of the photo. */
      const visibleFrom = -offX / shownW;
      const visibleTo = (w - offX) / shownW;
      const margin = (visibleTo - visibleFrom) * 0.12;
      /* Upright, the lower part of the branch lies under the dark surface for the
         text, so the beam keeps to the upper flowers there. */
      const from = Math.max(h > w ? 0.5 : 0.22, visibleFrom + margin);
      const to = Math.min(0.76, visibleTo - margin);
      /* Two sines with unequal periods, so the round does not visibly repeat. */
      const xi = from + (to - from) * (0.5 + 0.5 * Math.sin(t * speed / 5200));
      const yi = branchY(xi) + Math.sin(t * speed / 2300) * 0.05;
      const wander = toStage(xi, yi);
      /* During the run-in it moves from the left edge towards this path, after that it is
         only the path. */
      target.current.x = -0.08 + (wander.x + 0.08) * e;
      target.current.y = 0.6 + (wander.y - 0.6) * e;
    }
    /* During the run-in the curve leads, after it the inertia. Both together would visibly
       trail the cone. */
    const k = (reduced && !grabbed.current) || run < 1 ? 1 : 0.075;
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    el.style.setProperty("--sx", `${(current.current.x * 100).toFixed(2)}%`);
    el.style.setProperty("--sy", `${(current.current.y * 100).toFixed(2)}%`);
    el.style.setProperty("--r", `${(full * e).toFixed(1)}px`);
  });

  const lead = (clientX: number, clientY: number) => {
    if (reduced) return;
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    grabbed.current = true;
    target.current.x = (clientX - r.left) / r.width;
    target.current.y = (clientY - r.top) / r.height;
  };

  /* Same props in both cases, only the values change: the reduced-motion setting is not
     known on the first render, and dropping the props then would strand the hidden state. */
  const entrance = (delay: number, origin: { x?: number; y?: number }) => ({
    initial: reduced ? false : { opacity: 0, ...origin },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: reduced ? { duration: 0 } : { duration: 0.85, ease: EASE, delay },
  });

  return (
    <section
      ref={viewRef}
      className="spotlight-hero relative w-full min-w-0 overflow-hidden"
      style={{ background: GROUND }}
    >
      <style>{STYLES}</style>
      <div
        ref={stage}
        data-slot="spotlight-stage"
        onPointerMove={(e) => {
          lead(e.clientX, e.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) lead(t.clientX, t.clientY);
        }}
        className="relative min-h-[100svh] w-full touch-pan-y select-none"
        /* Before the first frame: parked on the flowers, so the server picture and a
           still under reduced motion already show both states. */
        style={
          {
            "--sx": "58%",
            "--sy": "37%",
            "--r": reduced ? "390px" : "0px",
          } as CSSProperties
        }
      >
        {/* The charred branch at the bottom. */}
        <img
          src={charredImage}
          srcSet={charredSrcSet ?? (charredImage === CHARRED ? CHARRED_SET : undefined)}
          sizes="100vw"
          alt=""
          aria-hidden
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* The same branch in flower above it, visible only inside the beam. */}
        <img
          ref={bloomImg}
          src={bloomImage}
          srcSet={bloomSrcSet ?? (bloomImage === BLOOM ? BLOOM_SET : undefined)}
          sizes="100vw"
          alt=""
          aria-hidden
          draggable={false}
          onLoad={() => {
            bloomLoaded.current = true;
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          style={{ maskImage: BEAM, WebkitMaskImage: BEAM }}
        />

        {/* The glow of the lamp. It lies over both pictures and turns the cut-out into a
            cone of light rather than a window. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle calc(var(--r, 0px) * 1.15) at var(--sx,50%) var(--sy,44%), rgba(238,240,222,0.09) 0%, rgba(238,240,222,0.035) 45%, rgba(0,0,0,0) 72%)",
          }}
        />

        {/* Darkening at the edges, so the text carries everywhere and the cone pulls
            inwards. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 55% 40%, rgba(7,8,10,0) 0%, rgba(7,8,10,0.5) 64%, rgba(7,8,10,0.88) 100%)",
          }}
        />

        {/* A fixed ground for the text row at the bottom. The beam travels down the thick
            end of the branch, and at some point it stands right behind the paragraph:
            without this surface the text then lies on bright moss. Only darken, never
            lighten, so the flowers keep their colour. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 max-md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.94) 0%, rgba(7,8,10,0.76) 15%, rgba(7,8,10,0.3) 33%, rgba(7,8,10,0) 47%)",
          }}
        />
        {/* Narrow, the paragraph wraps into many short lines and the text block reaches
            further up the picture. So the surface reaches further up too and leaves the
            headline zone clear. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.94) 0%, rgba(7,8,10,0.86) 34%, rgba(7,8,10,0.55) 48%, rgba(7,8,10,0.2) 62%, rgba(7,8,10,0) 74%)",
          }}
        />

        <div className="spotlight-layout relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-between px-6 py-12 md:px-14 md:py-20">
          <div className="spotlight-heading pt-10 pb-14 md:pt-16 md:pb-16">
            {/* The width hangs on the headline itself, not on the box around it: ch
                counts with the font size of the element, and the box has body text size.
                Set on the box, every line broke after one word. */}
            {/* The padding, cancelled by the same negative margin, enlarges the box of the
                fade mask: without it, letters dispersing past the edge would vanish. */}
            <h1
              className="-m-[1em] box-content max-w-[19ch] p-[1em] font-heading text-[clamp(1.75rem,10vw,2.5rem)] leading-[1.14] font-semibold tracking-[-0.04em] text-white md:text-[clamp(2.5rem,6vw,5.2rem)]"
              style={{ maskImage: HEADLINE_FADE, WebkitMaskImage: HEADLINE_FADE }}
            >
              {/* The visible words are split into letters, so screen readers get this instead. */}
              <span className="sr-only">{[intro, headline.join(", ")].filter(Boolean).join(" ")}</span>
              {intro && (
                <motion.span
                  aria-hidden
                  className="mb-[0.5em] block font-sans text-[0.36em] font-medium tracking-normal text-white/75"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.85, ease: EASE, delay: 0.15 }}
                >
                  {intro}
                </motion.span>
              )}
              <span aria-hidden className="block">
                <RotatingHeadline items={headline} interval={headlineInterval} reduced={reduced} />
              </span>
            </h1>
          </div>

          <div className="flex items-end justify-between gap-6 lg:gap-12">
            <motion.p
              {...entrance(0.5, { x: -60 })}
              className="relative z-10 m-0 max-w-[44ch] min-w-0 font-sans text-[15px] leading-relaxed text-white/75"
            >
              {description}
            </motion.p>
            {aside && (
              <motion.div {...entrance(0.74, { x: 60 })} className="spotlight-aside shrink-0">
                {aside}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpotlightRevealHero;
