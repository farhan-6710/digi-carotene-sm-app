import { HomeServiceCard } from "@/components/site/home/HomeServiceCard";
import { PublicSection } from "@/components/site/PublicSection";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";
import { servicesData, servicesSectionContent } from "@/constants/site/services";

// "Services" on the home page
export function HomeServicesSection() {
  return (
    <PublicSection
      id="services"
      className="relative border-b border-border bg-card/20 py-20 lg:py-32"
    >
      <PublicSectionHeader
        badge={servicesSectionContent.badge}
        title={servicesSectionContent.title}
        description={servicesSectionContent.description}
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {servicesData.map((service, index) => (
          <HomeServiceCard key={service.id} service={service} index={index} />
        ))}
      </div>
    </PublicSection>
  );
}
