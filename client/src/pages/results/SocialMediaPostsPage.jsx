import { FacebookPosts } from "@/components/results/social-media/FacebookPosts";
import { InstagramPosts } from "@/components/results/social-media/InstagramPosts";
import { SocialMediaLayout } from "@/components/results/social-media/SocialMediaLayout";

// How each post of one Instagram or Facebook account did in the chosen period
export function SocialMediaPostsPage() {
  return (
    <SocialMediaLayout
      activeTab="posts"
      renderInstagram={({ profile, range }) => <InstagramPosts profile={profile} range={range} />}
      renderFacebook={(chosen) => <FacebookPosts {...chosen} />}
    />
  );
}
