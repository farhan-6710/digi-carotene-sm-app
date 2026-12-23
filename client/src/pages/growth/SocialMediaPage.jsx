import { FacebookOverview } from "@/components/growth/social-media/FacebookOverview";
import { InstagramOverview } from "@/components/growth/social-media/InstagramOverview";
import { SocialMediaLayout } from "@/components/growth/social-media/SocialMediaLayout";

// Is one Instagram or Facebook account growing, and what worked best in the chosen period
export function SocialMediaPage() {
  return (
    <SocialMediaLayout
      activeTab="overview"
      renderInstagram={(chosen) => <InstagramOverview {...chosen} />}
      renderFacebook={(chosen) => <FacebookOverview {...chosen} />}
    />
  );
}
