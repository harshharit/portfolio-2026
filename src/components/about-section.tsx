import ScrollReveal from "@/components/ScrollReveal";
import { SkillLoops } from "@/components/skill-loops";
import { TechHeading } from "@/components/tech-heading";

const ABOUT =
  "I'm Harsh Harit, a Full Stack Developer building modern web apps with a focus on performance and design. I work daily with tools like Next.js, React, TypeScript, and Node.js, combining clean UI/UX with scalable backend solutions. This portfolio highlights my projects and growth as a developer.";

export function AboutSection() {
  return (
    <section id="about" className="relative -scroll-mt-[8vh] overflow-x-clip bg-background">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 pt-[22vh] md:gap-14 md:px-14 lg:gap-[min(3.5rem,5svh)]">
        <h2 className="m-0 text-[clamp(2.25rem,min(10vw,13svh),4.5rem)] headline text-white lg:text-[clamp(3.5rem,min(6.3vw,14svh),8rem)]">
          <TechHeading>About me</TechHeading>
        </h2>
        <ScrollReveal
          as="p"
          containerClassName="m-0!"
          textClassName="text-[clamp(1.375rem,2.65vw,2.375rem)]! lg:text-[clamp(1.375rem,min(2.65vw,5svh),2.375rem)]! leading-[1.35]! font-medium! tracking-[-0.025em] text-pretty text-foreground"
        >
          {ABOUT}
        </ScrollReveal>
      </div>

      <div className="pt-24 pb-[20vh] md:pt-32 lg:pt-[min(9rem,13svh)]">
        <SkillLoops />
      </div>
    </section>
  );
}
