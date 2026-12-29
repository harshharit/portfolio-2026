import { ProjectList } from "@/components/project-list";
import { ScrollTitle } from "@/components/scroll-title";
import { PROJECTS } from "@/lib/projects";

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="bg-background px-6 pt-[clamp(5.75rem,7vw,7rem)] pb-[20vh] text-foreground md:px-14"
    >
      <p className="m-0 mb-[clamp(0.625rem,1.4vw,1.125rem)] text-sm text-foreground/60 tabular-nums">
        2024 – 2025
      </p>
      <h2 className="m-0 mb-[clamp(2rem,4vw,3.5rem)] text-[clamp(2.25rem,min(10vw,13svh),4.5rem)] headline text-white lg:text-[clamp(3.5rem,min(6.3vw,14svh),8rem)]">
        <ScrollTitle
          lines={["Selected", "projects"]}
          after={
            <span className="relative top-[0.55em] ml-[0.35em] align-top font-sans text-[max(0.75rem,0.18em)] font-medium tracking-normal text-[#b4cc6e] tabular-nums">
              ({String(PROJECTS.length).padStart(2, "0")})
            </span>
          }
        />
      </h2>
      <ProjectList projects={PROJECTS} />
    </section>
  );
}
