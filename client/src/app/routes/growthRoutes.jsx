import { lazyPage } from "@/app/lazyPage";

const adset = ":campaignId/adsets/:adsetId";
const ad = `${adset}/ads/:adId`;

// The social media pages, in both portals
export const socialMediaRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/growth/SocialMediaPage"), "SocialMediaPage") },
  { path: "posts", element: lazyPage(() => import("@/pages/growth/SocialMediaPostsPage"), "SocialMediaPostsPage") },
  { path: "posts/:postId", element: lazyPage(() => import("@/pages/growth/SocialMediaPostPage"), "SocialMediaPostPage") },
];

// The ads pages, in both portals: campaigns, ad sets, ads and what was learned from each
export const adsRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/growth/AdsPage"), "AdsPage") },
  { path: ":campaignId", element: lazyPage(() => import("@/pages/growth/CampaignPage"), "CampaignPage") },
  { path: ":campaignId/learning", element: lazyPage(() => import("@/pages/growth/CampaignLearningPage"), "CampaignLearningPage") },
  { path: adset, element: lazyPage(() => import("@/pages/growth/AdsetPage"), "AdsetPage") },
  { path: `${adset}/learning`, element: lazyPage(() => import("@/pages/growth/AdsetLearningPage"), "AdsetLearningPage") },
  { path: ad, element: lazyPage(() => import("@/pages/growth/AdPage"), "AdPage") },
  { path: `${ad}/learning`, element: lazyPage(() => import("@/pages/growth/AdLearningPage"), "AdLearningPage") },
];
