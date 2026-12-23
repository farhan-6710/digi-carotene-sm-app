import { FadeIn } from "@/components/shared/FadeIn";
import { IconText } from "@/components/site/IconText";
import { PortalButton } from "@/components/site/PortalButton";
import { PublicSectionHeader } from "@/components/site/PublicSectionHeader";
import { PORTAL_FEATURES } from "@/constants/site/home";

// The client portal on the home page: what a client sees there, and the way in for clients and the team
export function HomePortal() {
  return (
    <section id="portals" className="mx-auto grid max-w-6xl scroll-mt-24 gap-x-12 gap-y-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div className="space-y-6">
        <PublicSectionHeader
          title="You always know where your content stands"
          text="As a client you get your own portal. Look in whenever you like, on your phone or computer."
        />
        <FadeIn className="space-y-3">
          <PortalButton />
          <p className="text-muted-foreground">For clients and for our team.</p>
        </FadeIn>
      </div>
      <div className="space-y-7">
        {PORTAL_FEATURES.map((feature) => (
          <IconText key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}
