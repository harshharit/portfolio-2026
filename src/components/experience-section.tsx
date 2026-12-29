import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { EXPERIENCE } from "@/lib/experience";

const ITEMS: TimelineItem[] = EXPERIENCE.map(({ id, company, role, date, location, summary, detail, status }) => ({
  id,
  title: company,
  subtitle: role,
  meta: (
    <>
      {date} · {location} · <span className={status === "Ongoing" ? "text-[#b4cc6e]" : undefined}>{status}</span>
    </>
  ),
  text: [summary, detail],
}));

export function ExperienceSection() {
  return <Timeline id="experience" title="Experience" periodLabel="2020 – Present" items={ITEMS} />;
}
