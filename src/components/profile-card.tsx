"use client";

import { useClock } from "@/lib/use-clock";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  month: "2-digit",
  day: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

/* A heartbeat that draws itself and runs off the other side. */
function Pulse() {
  return (
    <svg viewBox="0 0 150 73" fill="none" aria-hidden className="h-auto w-[150px] min-w-0 shrink text-[#b4cc6e]">
      <polyline
        points="0,45.486 38.514,45.486 44.595,33.324 50.676,45.486 57.771,45.486 62.838,55.622 71.959,9 80.067,63.729 84.122,45.486 97.297,45.486 103.379,40.419 110.473,45.486 150,45.486"
        stroke="currentColor"
        strokeWidth={3}
        strokeDasharray={300}
        className="animate-[pulse-draw_4s_linear_infinite] motion-reduce:animate-none"
      />
    </svg>
  );
}

export function ProfileCard() {
  const now = useClock(clock, "\u00a0");
  return (
    <section
      aria-label="About Harsh"
      className="w-full rounded-2xl border border-foreground/12 bg-[#07080a]/60 p-5 text-foreground backdrop-blur-md lg:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex shrink-0 items-center gap-3.5">
          <span
            aria-hidden
            className="grid size-12 place-items-center rounded-full bg-foreground/12 text-sm font-medium tracking-[-0.02em]"
          >
            HH
          </span>
          <div>
            <p className="m-0 font-heading text-2xl leading-none font-semibold tracking-[-0.025em] text-white">Harsh.</p>
            <p className="m-0 mt-0.5 text-sm text-foreground/65">@harshharitt</p>
          </div>
        </div>
        <Pulse />
      </div>

      <p className="m-0 mt-5 text-lg font-medium tracking-[-0.025em] text-white">
        I build <span className="rounded-md bg-foreground px-2 py-0.5 text-[#07080a]">Web Designs</span>.
      </p>
      <p className="m-0 mt-2.5 text-sm leading-relaxed text-foreground/75">
        Hello, I&rsquo;m Harsh! A 25-year-old developer based in Noida, India.
      </p>

      <div className="mt-5 flex items-end justify-between gap-4 text-xs leading-normal">
        <p className="m-0 text-foreground/75">
          &ldquo;How do i center
          <br />a div again??&rdquo;
        </p>
        <div className="text-right">
          <p className="m-0 flex items-center justify-end gap-2 text-[#b4cc6e]">
            <span aria-hidden className="size-2 animate-pulse rounded-full bg-current motion-reduce:animate-none" />
            Available for work
          </p>
          <p className="m-0 mt-1 whitespace-nowrap text-foreground/75 tabular-nums">{now}</p>
        </div>
      </div>
    </section>
  );
}
