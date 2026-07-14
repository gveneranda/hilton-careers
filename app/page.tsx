import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { GallerySlider } from "@/components/gallery/GallerySlider";
import { FeaturesSection } from "@/components/sections/FeaturesSection";
import { HeroSlider } from "@/components/sections/HeroSlider";
import { LocationSection } from "@/components/sections/LocationSection";
import { NewsSection } from "@/components/sections/NewsSection";

export default function Home() {
  return (
    <main>
      <HeroSlider />
      <div className="home-scroll-cover">
        <GallerySlider />
        <FeaturesSection />
        <ApplicationForm />
        <NewsSection />
        <LocationSection />
      </div>
    </main>
  );
}
