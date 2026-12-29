import LogoLoop from "@/components/LogoLoop";
import { SKILLS, SkillIcon, type SkillName } from "@/components/skill-icons";

/* Add, remove or reorder skills here; a new one also needs its logo in skill-icons.tsx. */
const TOP: SkillName[] = ["Next.js", "React", "Tailwind CSS", "Express.js", "MongoDB", "Python"];
const BOTTOM: SkillName[] = ["Claude", "Figma", "VS Code", "GitHub", "Docker"];

const toLogos = (skills: SkillName[]) =>
  skills.map((name) => ({ title: name, hoverColor: SKILLS[name].color, node: <SkillIcon name={name} /> }));

/* React Bits LogoLoop with its "Spotlight" settings, but gliding instead of stepping, and
   not muted, which would grey out the brand colors. The preset's sizes, a 44px logo
   and a 56px gap, are the largest here: they shrink so the longest name fits a phone. */
const SPOTLIGHT = {
  speed: 70,
  labels: "inline",
  focus: 0.7,
  step: false,
  style: {
    "--logoloop-logoHeight": "clamp(28px, 3.4vw, 44px)",
    "--logoloop-gap": "clamp(28px, 4.2vw, 56px)",
  },
} as const;

/* Two rows of skills, one moving right and the one below it moving left. The column must
   keep to the screen (grid-cols-1): a LogoLoop in a box that grows with it never settles. */
export function SkillLoops() {
  return (
    <div id="stack" className="grid grid-cols-1 gap-4 text-foreground md:gap-6">
      <LogoLoop {...SPOTLIGHT} logos={toLogos(TOP)} direction="right" ariaLabel="Languages, frameworks and databases" />
      <LogoLoop {...SPOTLIGHT} logos={toLogos(BOTTOM)} direction="left" ariaLabel="Tools" />
    </div>
  );
}
