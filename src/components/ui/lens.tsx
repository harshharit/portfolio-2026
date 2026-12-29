"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";

type LensProps = {
  children: ReactNode;
  /** A sharper version of the children, loaded on hover and laid over them inside the lens. */
  detail?: ReactNode;
  /** How much the lens enlarges. */
  zoomFactor?: number;
  /** The width of the lens in pixels. It is never more than 60% of what it covers. */
  lensSize?: number;
  /** Seconds the lens takes to open and close. */
  duration?: number;
};

/* Phones and tablets, which have no cursor to follow. */
const isTouch = () => matchMedia("(hover: none)").matches;

/**
 * From Magic UI. Changed here: the lens stays under the cursor while its photo drifts with the scroll,
 * takes a sharper picture to enlarge, opens with a tap on touch screens, fits small photos, and leaves the corners straight. The parts for
 * a lens fixed in one place are gone, and so is the tab stop, which had nothing to do on a photo.
 */
export function Lens({ children, detail, zoomFactor = 2, lensSize = 150, duration = 0.1 }: LensProps) {
  const [isHovering, setIsHovering] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const cursor = useRef({ x: 0, y: 0 });
  const still = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const radius = useMotionValue(lensSize / 2);
  const origin = useMotionTemplate`${x}px ${y}px`;
  const mask = useMotionTemplate`radial-gradient(circle ${radius}px at ${x}px ${y}px, black 100%, transparent 100%)`;

  /* Puts the lens under the cursor. False once the cursor is no longer over the photo. */
  const place = useCallback(() => {
    const box = container.current?.getBoundingClientRect();
    if (!box) return false;
    const left = cursor.current.x - box.left;
    const top = cursor.current.y - box.top;
    x.set(left);
    y.set(top);
    radius.set(Math.min(lensSize, box.width * 0.6) / 2);
    return left >= 0 && top >= 0 && left <= box.width && top <= box.height;
  }, [x, y, radius, lensSize]);

  const open = (event: MouseEvent) => {
    cursor.current = { x: event.clientX, y: event.clientY };
    if (place()) setIsHovering(true);
  };

  /* After a tap, phones go on sending mouse events from that spot to each photo that scrolls past. */
  const follow = (event: MouseEvent) => {
    if (!isTouch()) open(event);
  };

  useEffect(() => {
    if (!isHovering) return;
    let frame = requestAnimationFrame(function step() {
      if (place()) frame = requestAnimationFrame(step);
      else setIsHovering(false);
    });
    /* On touch screens the next touch closes it, whether that is a scroll or a tap. */
    const close = () => {
      if (isTouch()) setIsHovering(false);
    };
    window.addEventListener("pointerdown", close);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerdown", close);
    };
  }, [isHovering, place]);

  return (
    <div
      ref={container}
      className="relative overflow-hidden"
      onMouseEnter={follow}
      onMouseMove={follow}
      onMouseLeave={() => setIsHovering(false)}
      onClick={(event) => {
        if (isTouch()) open(event);
      }}
    >
      {children}
      <AnimatePresence>
        {isHovering && (
          <motion.div
            initial={{ opacity: 0, scale: still ? 1 : 0.58 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: still ? 1 : 0.8 }}
            transition={{ duration }}
            aria-hidden="true"
            inert
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ maskImage: mask, WebkitMaskImage: mask, transformOrigin: origin }}
          >
            <motion.div className="absolute inset-0" style={{ scale: zoomFactor, transformOrigin: origin }}>
              {children}
              {detail && <div className="absolute inset-0">{detail}</div>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
