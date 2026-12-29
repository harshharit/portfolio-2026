"use client";
import { useState, type ComponentProps } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface Transform {
  x: number;
  y: number;
  rotationZ: number;
}

const transforms: Transform[] = [
  { x: -0.8, y: -0.6, rotationZ: -29 },
  { x: -0.2, y: -0.4, rotationZ: -6 },
  { x: -0.05, y: 0.1, rotationZ: 12 },
  { x: -0.05, y: -0.1, rotationZ: -9 },
  { x: -0.1, y: 0.55, rotationZ: 3 },
  { x: 0, y: -0.1, rotationZ: 9 },
  { x: 0, y: 0.15, rotationZ: -12 },
  { x: 0, y: 0.15, rotationZ: -17 },
  { x: 0, y: -0.65, rotationZ: 9 },
  { x: 0.1, y: 0.4, rotationZ: 12 },
  { x: 0, y: -0.15, rotationZ: -9 },
  { x: 0.2, y: 0.15, rotationZ: 12 },
  { x: 0.8, y: 0.6, rotationZ: 20 },
];

const variants: Variants = {
  open: (i: number) => {
    // Words longer than the list start over instead of crashing.
    const t = transforms[i % transforms.length];
    return {
      x: `${t.x}em`,
      y: `${t.y}em`,
      rotateZ: t.rotationZ,
      transition: { duration: 0.75, ease: [0.33, 1, 0.68, 1] },
      zIndex: 1,
    };
  },
  closed: {
    x: 0,
    y: 0,
    rotateZ: 0,
    transition: { duration: 0.75, ease: [0.33, 1, 0.68, 1] },
    zIndex: 0,
  },
};

type TextDisperseProps = Omit<
  ComponentProps<"span">,
  "onMouseEnter" | "onMouseLeave" | "children"
> & {
  /** Best at 13 characters or fewer. */
  children: string;
  onHover?: (isActive: boolean) => void;
};

/* A span, not a div, so it can sit inside a heading. */
export function TextDisperse({ children, onHover, className, ...props }: TextDisperseProps) {
  const [isAnimated, setIsAnimated] = useState(false);
  const reduced = useReducedMotion();

  const setHover = (active: boolean) => {
    onHover?.(active);
    setIsAnimated(active);
  };

  return (
    <span
      className={cn("relative flex cursor-pointer justify-between text-[6vw]", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      {...props}
    >
      {children.split("").map((char, i) => (
        <motion.span
          key={char + i}
          custom={i}
          variants={variants}
          initial={false}
          animate={isAnimated && !reduced ? "open" : "closed"}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}
