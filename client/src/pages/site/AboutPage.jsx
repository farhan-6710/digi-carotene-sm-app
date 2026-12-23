import { AboutCtaSection } from "@/components/site/about/AboutCtaSection";
import { AboutHeroSection } from "@/components/site/about/AboutHeroSection";
import { AboutSectionsGrid } from "@/components/site/about/AboutSectionsGrid";
import { AboutStatsSection } from "@/components/site/about/AboutStatsSection";
import { AboutValuesSection } from "@/components/site/about/AboutValuesSection";

// The About page of the public website
export function AboutPage() {
  return (
    <div className="overflow-hidden bg-background text-foreground">
      <AboutHeroSection />
      <AboutStatsSection />
      <AboutSectionsGrid />
      <AboutValuesSection />
      <AboutCtaSection />
    </div>
  );
}
