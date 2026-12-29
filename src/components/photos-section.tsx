import { ParallaxGallery } from "@/components/ui/skiper-ui/skiper30";
import { CAPTURES } from "@/lib/captures";

export function PhotosSection() {
  return (
    <section id="photos" className="relative bg-background">
      <ParallaxGallery title="Through my lens" columns={CAPTURES} />
    </section>
  );
}
