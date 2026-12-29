import { AboutSection } from "@/components/about-section";
import { ExperienceSection } from "@/components/experience-section";
import { IntroHero } from "@/components/intro-hero";
import { MusicSection } from "@/components/music-section";
import { PageContent } from "@/components/page-content";
import { PhotosSection } from "@/components/photos-section";
import { SiteFooter } from "@/components/site-footer";
import { ProjectsSection } from "@/components/projects-section";
import StaggeredMenu from "@/components/StaggeredMenu";
import { SmoothScroll } from "@/components/smooth-scroll";

const MENU_ITEMS = [
  { label: "Home", link: "#home" },
  { label: "About", link: "#about" },
  { label: "Experience", link: "#experience" },
  { label: "Projects", link: "#projects" },
  { label: "Music", link: "#music" },
  { label: "Gallery", link: "#photos" },
  { label: "Contact", link: "#contact" },
];

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <StaggeredMenu isFixed name="Harsh Harit" position="right" items={MENU_ITEMS} />
      <PageContent>
        <div id="home">
          {/* The first hero is kept in components/old-hero.tsx. */}
          <IntroHero />
        </div>
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <MusicSection />
        <PhotosSection />
      </PageContent>
      <SiteFooter />
    </>
  );
}
