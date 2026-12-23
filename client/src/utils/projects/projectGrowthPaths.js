import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/constants/growth/shared/growthUrlParams";
import { CLIENT_GROWTH_PATHS, TEAM_GROWTH_PATHS } from "@/constants/routes/socialMediaRoutes";

export function buildProjectContentPerformancePath(portal, organicAccountId) {
  const paths = portal === "team" ? TEAM_GROWTH_PATHS : CLIENT_GROWTH_PATHS;
  return `${paths.postsPath}?${GROWTH_ORGANIC_ACCOUNT_PARAM}=${encodeURIComponent(organicAccountId)}`;
}

export function buildProjectCampaignAnalyticsPath(portal, adAccountId) {
  const paths = portal === "team" ? TEAM_GROWTH_PATHS : CLIENT_GROWTH_PATHS;
  return `${paths.adsPath}?${GROWTH_AD_ACCOUNT_PARAM}=${encodeURIComponent(adAccountId)}`;
}
