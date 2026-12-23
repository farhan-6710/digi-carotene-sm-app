import { HomeContactSection } from "@/components/site/home/HomeContactSection";
import { HomeHeroSection } from "@/components/site/home/HomeHeroSection";
import { HomePortalsSection } from "@/components/site/home/HomePortalsSection";
import { HomeServicesSection } from "@/components/site/home/HomeServicesSection";

// The home page of the public website
export function HomePage() {
  return (
    <div className="overflow-hidden bg-background text-foreground">
      <HomeHeroSection />
      <HomeServicesSection />
      <HomePortalsSection />
      <HomeContactSection />
    </div>
  );
}
