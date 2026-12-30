import { lazyPage } from "@/app/lazyPage";

const adset = ":campaignId/adsets/:adsetId";
const ad = `${adset}/ads/:adId`;

// The social media pages, in both portals
export const socialMediaRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/results/SocialMediaPage"), "SocialMediaPage") },
  { path: "posts", element: lazyPage(() => import("@/pages/results/SocialMediaPostsPage"), "SocialMediaPostsPage") },
  { path: "posts/:postId", element: lazyPage(() => import("@/pages/results/SocialMediaPostPage"), "SocialMediaPostPage") },
];

const loadAdItemPage = () => import("@/pages/results/AdItemPage");
const loadAdItemLearningPage = () => import("@/pages/results/AdItemLearningPage");

// The ads pages, in both portals: campaigns, ad sets, ads and what was learned from each.
// Each address calls lazyPage itself, so going from a campaign to its ad set opens a new page with nothing kept
export const adsRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/results/AdsPage"), "AdsPage") },
  { path: ":campaignId", element: lazyPage(loadAdItemPage, "AdItemPage") },
  { path: ":campaignId/learning", element: lazyPage(loadAdItemLearningPage, "AdItemLearningPage") },
  { path: adset, element: lazyPage(loadAdItemPage, "AdItemPage") },
  { path: `${adset}/learning`, element: lazyPage(loadAdItemLearningPage, "AdItemLearningPage") },
  { path: ad, element: lazyPage(loadAdItemPage, "AdItemPage") },
  { path: `${ad}/learning`, element: lazyPage(loadAdItemLearningPage, "AdItemLearningPage") },
];
