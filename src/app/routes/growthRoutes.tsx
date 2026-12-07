import type { RouteObject } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";

const GrowthDashboardPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthDashboardPage"), "GrowthDashboardPage");
const GrowthContentPerformancePage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthContentPerformancePage"), "GrowthContentPerformancePage");
const GrowthPostDetailPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthPostDetailPage"), "GrowthPostDetailPage");
const GrowthCampaignAnalyticsPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCampaignAnalyticsPage"), "GrowthCampaignAnalyticsPage");
const GrowthCampaignDetailPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCampaignDetailPage"), "GrowthCampaignDetailPage");
const GrowthCampaignLearningPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCampaignLearningPage"), "GrowthCampaignLearningPage");
const GrowthCampaignChangesPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCampaignChangesPage"), "GrowthCampaignChangesPage");
const GrowthCampaignTabPlaceholderPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCampaignTabPlaceholderPage"), "GrowthCampaignTabPlaceholderPage");
const GrowthAdsetDetailPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthAdsetDetailPage"), "GrowthAdsetDetailPage");
const GrowthAdsetLearningPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthAdsetLearningPage"), "GrowthAdsetLearningPage");
const GrowthAdDetailPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthAdDetailPage"), "GrowthAdDetailPage");
const GrowthAdLearningPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthAdLearningPage"), "GrowthAdLearningPage");
const GrowthReportsPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthReportsPage"), "GrowthReportsPage");
const GrowthCustomReportBuilderPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthCustomReportBuilderPage"), "GrowthCustomReportBuilderPage");
const GrowthManageAccountsPage = lazyRoutePage(() => import("@/features/growth-and-analytics/pages/GrowthManageAccountsPage"), "GrowthManageAccountsPage");

const campaign = "campaigns/:campaignId";
const adset = `${campaign}/adsets/:adsetId`;
const ad = `${adset}/ads/:adId`;

/** Growth pages shared by the team and client portals. */
export const growthChildRoutes: RouteObject[] = [
  { index: true, element: <GrowthDashboardPage /> },
  { path: "content-performance", element: <GrowthContentPerformancePage /> },
  { path: "content-performance/posts/:postId", element: <GrowthPostDetailPage /> },
  { path: "campaigns", element: <GrowthCampaignAnalyticsPage /> },
  { path: campaign, element: <GrowthCampaignDetailPage /> },
  { path: `${campaign}/learning`, element: <GrowthCampaignLearningPage /> },
  { path: `${campaign}/changes`, element: <GrowthCampaignChangesPage /> },
  { path: `${campaign}/alerts`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: `${campaign}/structure`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: `${campaign}/settings`, element: <GrowthCampaignTabPlaceholderPage /> },
  { path: adset, element: <GrowthAdsetDetailPage /> },
  { path: `${adset}/learning`, element: <GrowthAdsetLearningPage /> },
  { path: ad, element: <GrowthAdDetailPage /> },
  { path: `${ad}/learning`, element: <GrowthAdLearningPage /> },
];

/** Team portal adds the report builder and account management. */
export const teamGrowthChildRoutes: RouteObject[] = [
  ...growthChildRoutes,
  { path: "custom-report", element: <GrowthCustomReportBuilderPage /> },
  { path: "reports", element: <GrowthReportsPage /> },
  { path: "manage-accounts", element: <GrowthManageAccountsPage /> },
];

export const clientGrowthChildRoutes: RouteObject[] = [
  ...growthChildRoutes,
  { path: "reports", element: <GrowthReportsPage /> },
];
