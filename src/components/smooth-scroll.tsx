"use client";

import { useReducedMotion } from "framer-motion";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/* Soft, gliding scroll for the whole page. Menu links glide too. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  return reduced ? null : <ReactLenis root options={{ anchors: true }} />;
}
