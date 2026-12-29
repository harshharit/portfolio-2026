"use client";

import { useEffect, useRef, type ReactNode } from "react";

const hold = (el: HTMLElement) => {
  el.style.position = "";
  el.style.top = `calc(100svh - ${el.offsetHeight}px)`;
};

/* While the page is held, its sections are not where they will be after scrolling back.
   This lets go until the next frame, so that whatever is about to scroll aims at the right place. */
const letGo = (el: HTMLElement) => {
  el.style.position = "relative";
  el.style.top = "0px";
  requestAnimationFrame(() => hold(el));
};

/* Everything above the footer. It scrolls as usual until its last screen, then holds still
   while the footer slides up over it. */
export function PageContent({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const observer = new ResizeObserver(() => hold(el));
    observer.observe(el);

    /* Links to a section, such as the menu's and "Back to top". */
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest('a[href^="#"]')) letGo(el);
    };
    window.addEventListener("click", onClick, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <main
      ref={main}
      /* Tabbing back up from the footer. */
      onFocus={({ currentTarget, target }) => {
        letGo(currentTarget);
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      }}
      className="sticky z-0 bg-background"
    >
      {children}
    </main>
  );
}
