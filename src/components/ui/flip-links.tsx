"use client";

import { motion, type Variants } from "framer-motion";

const list: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

export type FlipLinkItem = { label: string; href: string };

/* Big links whose letters flip over one by one on hover. `shown` starts the entrance. */
export function FlipLinks({ links, shown, className = "" }: { links: FlipLinkItem[]; shown: boolean; className?: string }) {
  return (
    <motion.ul role="list" className={`m-0 grid list-none p-0 ${className}`} variants={list} initial="hidden" animate={shown ? "visible" : "hidden"}>
      {links.map((link) => (
        <motion.li key={link.label} variants={item}>
          <FlipLink {...link} />
        </motion.li>
      ))}
    </motion.ul>
  );
}

function FlipLink({ label, href }: FlipLinkItem) {
  const external = href.startsWith("http");
  const letters = (state: string) =>
    label.split("").map((letter, i) => (
      <span
        key={i}
        className={`inline-block transition-transform duration-300 ease-in-out motion-reduce:transition-none ${state}`}
        style={{ transitionDelay: `${i * 25}ms` }}
      >
        {letter}
      </span>
    ));

  return (
    <a
      href={href}
      aria-label={external ? `${label} (opens in a new tab)` : label}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group relative block w-fit overflow-hidden headline leading-[0.75] whitespace-nowrap transition-opacity duration-300 hover:opacity-80 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <span aria-hidden className="flex">
        {letters("group-hover:-translate-y-[110%] group-focus-visible:-translate-y-[110%]")}
      </span>
      <span aria-hidden className="absolute inset-0 flex">
        {letters("translate-y-[110%] group-hover:translate-y-0 group-focus-visible:translate-y-0")}
      </span>
    </a>
  );
}
