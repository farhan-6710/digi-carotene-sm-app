import { HomePortalCard } from "@/components/site/home/HomePortalCard";
import { PublicSection } from "@/components/site/PublicSection";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";
import { portalCards, portalsSectionContent } from "@/constants/site/portals";

// The two portals on the home page, for the team and for clients
export function HomePortalsSection() {
  return (
    <PublicSection id="portals" className="border-b border-border py-20 lg:py-32">
      <PublicSectionHeader
        badge={portalsSectionContent.badge}
        badgeVariant="accent"
        title={portalsSectionContent.title}
        description={portalsSectionContent.description}
      />

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {portalCards.map((portal) => (
          <HomePortalCard key={portal.id} portal={portal} />
        ))}
      </div>
    </PublicSection>
  );
}
