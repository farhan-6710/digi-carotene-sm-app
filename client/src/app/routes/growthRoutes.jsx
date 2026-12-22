import { lazyRoutePage } from "@/app/lazyRoute";

const GrowthDashboardPage = lazyRoutePage(() => import("@/pages/growth/GrowthDashboardPage"), "GrowthDashboardPage");
const GrowthContentPerformancePage = lazyRoutePage(() => import("@/pages/growth/GrowthContentPerformancePage"), "GrowthContentPerformancePage");
const GrowthPostDetailPage = lazyRoutePage(() => import("@/pages/growth/GrowthPostDetailPage"), "GrowthPostDetailPage");
const GrowthCampaignAnalyticsPage = lazyRoutePage(() => import("@/pages/growth/GrowthCampaignAnalyticsPage"), "GrowthCampaignAnalyticsPage");
const GrowthCampaignDetailPage = lazyRoutePage(() => import("@/pages/growth/GrowthCampaignDetailPage"), "GrowthCampaignDetailPage");
const GrowthCampaignLearningPage = lazyRoutePage(() => import("@/pages/growth/GrowthCampaignLearningPage"), "GrowthCampaignLearningPage");
const GrowthCampaignTabPlaceholderPage = lazyRoutePage(() => import("@/pages/growth/GrowthCampaignTabPlaceholderPage"), "GrowthCampaignTabPlaceholderPage");
const GrowthAdsetDetailPage = lazyRoutePage(() => import("@/pages/growth/GrowthAdsetDetailPage"), "GrowthAdsetDetailPage");
const GrowthAdsetLearningPage = lazyRoutePage(() => import("@/pages/growth/GrowthAdsetLearningPage"), "GrowthAdsetLearningPage");
const GrowthAdDetailPage = lazyRoutePage(() => import("@/pages/growth/GrowthAdDetailPage"), "GrowthAdDetailPage");
const GrowthAdLearningPage = lazyRoutePage(() => import("@/pages/growth/GrowthAdLearningPage"), "GrowthAdLearningPage");
const GrowthCustomReportBuilderPage = lazyRoutePage(() => import("@/pages/growth/GrowthCustomReportBuilderPage"), "GrowthCustomReportBuilderPage");
const GrowthManageAccountsPage = lazyRoutePage(() => import("@/pages/growth/GrowthManageAccountsPage"), "GrowthManageAccountsPage");

const campaign = "campaigns/:campaignId";
const adset = `${campaign}/adsets/:adsetId`;
const ad = `${adset}/ads/:adId`;

/** Growth pages shared by the team and client portals. */
const growthChildRoutes = [
  { index: true, element: <GrowthDashboardPage /> },
  { path: "content-performance", element: <GrowthContentPerformancePage /> },
  { path: "content-performance/posts/:postId", element: <GrowthPostDetailPage /> },
  { path: "campaigns", element: <GrowthCampaignAnalyticsPage /> },
  { path: campaign, element: <GrowthCampaignDetailPage /> },
  { path: `${campaign}/learning`, element: <GrowthCampaignLearningPage /> },
  { path: `${campaign}/changes`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: `${campaign}/alerts`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: `${campaign}/structure`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: `${campaign}/settings`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: adset, element: <GrowthAdsetDetailPage /> },
  { path: `${adset}/learning`, element: <GrowthAdsetLearningPage /> },
  { path: ad, element: <GrowthAdDetailPage /> },
  { path: `${ad}/learning`, element: <GrowthAdLearningPage /> },
];

/** Team portal adds the report builder and account management. */
export const teamGrowthChildRoutes = [
  ...growthChildRoutes,
  { path: "custom-report", element: <GrowthCustomReportBuilderPage /> },
  { path: "manage-accounts", element: <GrowthManageAccountsPage /> },
];

/** Client portal gets the shared Growth pages only. */
export const clientGrowthChildRoutes = growthChildRoutes;
