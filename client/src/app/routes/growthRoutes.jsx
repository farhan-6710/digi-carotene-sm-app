import { lazyRoutePage } from "@/app/lazyRoute";

const SocialMediaPage = lazyRoutePage(() => import("@/pages/growth/SocialMediaPage"), "SocialMediaPage");
const SocialMediaPostsPage = lazyRoutePage(() => import("@/pages/growth/SocialMediaPostsPage"), "SocialMediaPostsPage");
const SocialMediaPostPage = lazyRoutePage(() => import("@/pages/growth/SocialMediaPostPage"), "SocialMediaPostPage");
const AdsPage = lazyRoutePage(() => import("@/pages/growth/AdsPage"), "AdsPage");
const CampaignPage = lazyRoutePage(() => import("@/pages/growth/CampaignPage"), "CampaignPage");
const CampaignLearningPage = lazyRoutePage(() => import("@/pages/growth/CampaignLearningPage"), "CampaignLearningPage");
const AdsetPage = lazyRoutePage(() => import("@/pages/growth/AdsetPage"), "AdsetPage");
const AdsetLearningPage = lazyRoutePage(() => import("@/pages/growth/AdsetLearningPage"), "AdsetLearningPage");
const AdPage = lazyRoutePage(() => import("@/pages/growth/AdPage"), "AdPage");
const AdLearningPage = lazyRoutePage(() => import("@/pages/growth/AdLearningPage"), "AdLearningPage");

const adset = ":campaignId/adsets/:adsetId";
const ad = `${adset}/ads/:adId`;

// The social media pages, in both portals
export const socialMediaRoutes = [
  { index: true, element: <SocialMediaPage /> },
  { path: "posts", element: <SocialMediaPostsPage /> },
  { path: "posts/:postId", element: <SocialMediaPostPage /> },
];

// The ads pages, in both portals: campaigns, ad sets, ads and what was learned from each
export const adsRoutes = [
  { index: true, element: <AdsPage /> },
  { path: ":campaignId", element: <CampaignPage /> },
  { path: ":campaignId/learning", element: <CampaignLearningPage /> },
  { path: adset, element: <AdsetPage /> },
  { path: `${adset}/learning`, element: <AdsetLearningPage /> },
  { path: ad, element: <AdPage /> },
  { path: `${ad}/learning`, element: <AdLearningPage /> },
];
