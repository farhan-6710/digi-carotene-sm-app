import { FacebookPosts } from "@/components/growth/social-media/FacebookPosts";
import { InstagramPosts } from "@/components/growth/social-media/InstagramPosts";
import { SocialMediaLayout } from "@/components/growth/social-media/SocialMediaLayout";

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
