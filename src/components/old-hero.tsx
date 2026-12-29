import { ProfileCard } from "@/components/profile-card";
import { SpotlightRevealHero } from "@/components/ui/spotlight-reveal-hero";

/* The first hero, with the branch, the changing headline and the profile card. Kept for
   later: to bring it back, put <OldHero /> in place of <IntroHero /> in app/page.tsx. */
export function OldHero() {
  return (
    <SpotlightRevealHero
      intro="I am a"
      headline={["Software Engineer", "Web Developer", "UI/UX Designer"]}
      headlineInterval={4000}
      aside={<ProfileCard />}
      description="I turn ideas into thoughtful digital experiences, building software that is functional, intuitive, and made to grow. Always exploring, always creating, always evolving."
    />
  );
}
