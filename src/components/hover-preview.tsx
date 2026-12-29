"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "framer-motion";
import Image from "next/image";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";

const SPRING = { stiffness: 260, damping: 28, mass: 0.6 };
/* The space between the cursor and the picture, and between the picture and the screen's edges. */
const GAP = 28;
const EDGE = 16;

/* Shows a picture beside the cursor while it is over a child marked data-preview={index}. It trails the
   cursor a little and, from one child to the next, slides to the next picture. Only where there is a
   cursor: touch screens never load the pictures. */
export function HoverPreview({ images, children }: { images: string[]; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  /* slide: whether the picture was already open, so that it slides on instead of just appearing. */
  const [preview, setPreview] = useState({ index: 0, open: false, slide: false });

  const left = useMotionValue(0);
  const top = useMotionValue(0);
  const x = useSpring(left, SPRING);
  const y = useSpring(top, SPRING);
  const rotate = useTransform(useVelocity(x), [-1800, 1800], [-5, 5]);

  const close = () => setPreview((now) => (now.open ? { ...now, open: false } : now));

  const follow = ({ target, clientX, clientY }: MouseEvent) => {
    const index = Number((target as Element).closest<HTMLElement>("[data-preview]")?.dataset.preview ?? -1);
    const box = card.current;
    if (index < 0 || !box) return close();
    const { offsetWidth: width, offsetHeight: height } = box;
    const page = document.documentElement;
    const fits = clientX + GAP + width + EDGE <= page.clientWidth;
    left.set(fits ? clientX + GAP : Math.max(EDGE, clientX - GAP - width));
    top.set(Math.max(EDGE, Math.min(page.clientHeight - height - EDGE, clientY - height / 2)));
    if (still || !preview.open) {
      x.jump(left.get());
      y.jump(top.get());
    }
    setPreview((now) => (now.open && now.index === index ? now : { index, open: true, slide: now.open }));
  };

  return (
    <div onMouseMove={follow} onMouseLeave={close} onClick={close}>
      {children}
      <motion.div
        ref={card}
        aria-hidden="true"
        style={{ x, y, rotate: still ? 0 : rotate }}
        className="pointer-events-none fixed top-0 left-0 z-10 hidden w-[clamp(16rem,26vw,25rem)] [@media(hover:hover)]:block"
      >
        <motion.div
          initial={false}
          animate={{ opacity: preview.open ? 1 : 0, scale: preview.open || still ? 1 : 0.85 }}
          transition={{ duration: still ? 0 : 0.3, ease: [0.2, 0.7, 0.1, 1] }}
          className="aspect-video overflow-hidden rounded-xl shadow-2xl shadow-black/60 ring-1 ring-foreground/15"
        >
          <motion.div
            initial={false}
            animate={{ y: `${-100 * preview.index}%` }}
            transition={{ duration: preview.slide && !still ? 0.55 : 0, ease: [0.2, 0.7, 0.1, 1] }}
            className="size-full"
          >
            {images.map((src) => (
              <div key={src} className="relative size-full">
                <Image src={src} alt="" fill sizes="25rem" className="object-cover" />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
