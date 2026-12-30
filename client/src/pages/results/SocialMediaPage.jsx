import { FacebookOverview } from "@/components/results/social-media/FacebookOverview";
import { InstagramOverview } from "@/components/results/social-media/InstagramOverview";
import { SocialMediaLayout } from "@/components/results/social-media/SocialMediaLayout";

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
