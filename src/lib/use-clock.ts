import { useSyncExternalStore } from "react";

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};

/* The time now, written by the given format and updated every second. The page is built ahead of
   time, so until it runs in the browser this is the placeholder. */
export function useClock(format: Intl.DateTimeFormat, placeholder: string) {
  return useSyncExternalStore(everySecond, () => format.format(Date.now()), () => placeholder);
}
