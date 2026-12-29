"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useRef, useState } from "react";
import { HoverPreview } from "@/components/hover-preview";
import type { Project } from "@/lib/projects";

/* The number, then everything else. */
const OUTER = "grid grid-cols-1 md:grid-cols-[3rem_minmax(0,1fr)] lg:grid-cols-[4.75rem_minmax(0,1fr)]";
const EASE = "duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] motion-reduce:transition-none";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <HoverPreview images={projects.map(({ image }) => image)}>
      <ol className="m-0 list-none border-b border-foreground/20 p-0">
        {projects.map((project, i) => (
          <Row key={project.title} project={project} index={i} />
        ))}
      </ol>
    </HoverPreview>
  );
}

function Row({ project, index }: { project: Project; index: number }) {
  const { title, role, stack, date, points } = project;
  const [open, setOpen] = useState(false);
  const panel = useId();

  /* As the row scrolls in, its line draws across, the title slides up and the rest fades in. */
  const row = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: row, offset: ["start end", "start 0.8"] });
  const scaleX = useTransform(scrollYProgress, [0, 0.8], [0, 1]);
  const y = useTransform(scrollYProgress, [0.1, 1], ["110%", "0%"]);
  const opacity = useTransform(scrollYProgress, [0.4, 1], [0, 1]);

  return (
    <li ref={row}>
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-px origin-left bg-foreground/20 motion-reduce:transform-none!"
      />
      {/* A press anywhere on the line opens the row. From the keyboard it is the button in the title.
          An open row shows no image, which would cover its text. */}
      <div
        data-preview={open ? undefined : index}
        onClick={() => setOpen(!open)}
        className={`group relative cursor-pointer py-6 has-focus-visible:outline-2 has-focus-visible:outline-[#b4cc6e] md:items-baseline md:py-8 ${OUTER}`}
      >
        <motion.p
          style={{ opacity }}
          className="m-0 mb-3 text-sm tabular-nums text-foreground/60 motion-reduce:opacity-100! md:mb-0"
        >
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <span className="ml-5 md:hidden">{date}</span>
        </motion.p>
        <div className="grid grid-cols-1 gap-x-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_9rem] md:items-baseline lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.85fr)_minmax(0,1.1fr)_9.5rem] xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,1.25fr)_9.5rem]">
          {/* The padding on the right is room for the name to move into on hover. */}
          <h3 className="m-0 -mr-3 overflow-hidden pr-3 pb-[0.12em] text-[clamp(1.875rem,3.1vw,3.25rem)] font-heading leading-[1.05] font-semibold tracking-[-0.03em]">
            <motion.span style={{ y }} className="block motion-reduce:transform-none!">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panel}
                className={`cursor-pointer text-left outline-none transition-[translate,color] ${EASE} group-hover:text-[#b4cc6e] motion-safe:group-hover:translate-x-3 ${open ? "text-[#b4cc6e]" : ""}`}
              >
                {title}
              </button>
            </motion.span>
          </h3>
          {/* Two columns on wide screens, one above the other on the rest. */}
          <div className="mt-2 text-[0.9375rem] leading-normal text-foreground/65 md:mt-0 lg:contents">
            <motion.p style={{ opacity }} className="m-0 motion-reduce:opacity-100!">
              {role}
            </motion.p>
            <motion.p style={{ opacity }} className="m-0 motion-reduce:opacity-100!">
              {stack}
            </motion.p>
          </div>
          <motion.div
            style={{ opacity }}
            className="flex justify-end gap-5 text-sm tabular-nums text-foreground/60 motion-reduce:opacity-100!"
          >
            <span className="hidden md:inline">{date}</span>
            <Plus
              aria-hidden="true"
              strokeWidth={1.5}
              className={`absolute top-5 right-0 size-5 transition-[rotate,color] ${EASE} group-hover:text-[#b4cc6e] md:static md:-mt-0.5 ${open ? "rotate-45 text-[#b4cc6e]" : ""}`}
            />
          </motion.div>
        </div>
      </div>
      <div
        id={panel}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] ${EASE} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className={`min-h-0 overflow-hidden ${OUTER}`}>
          <ul className="m-0 grid list-none gap-x-8 gap-y-4 p-0 pb-8 text-base leading-relaxed text-foreground/80 md:col-start-2 md:pb-10 lg:grid-cols-2 lg:gap-x-16">
            {points.map((point) => (
              <li key={point} className="max-w-[62ch]">
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
