import { teamGrowthBasePath } from "@/constants/growth/shared/navigation";
import { CLIENT_GROWTH_BASE_PATH } from "@/constants/routes/clientPortalRoutes";
import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/constants/growth/shared/growthUrlParams";

export function buildProjectContentPerformancePath(portal, organicAccountId) {
  const base =
    portal === "team" ? teamGrowthBasePath : CLIENT_GROWTH_BASE_PATH;
  return `${base}/content-performance?${GROWTH_ORGANIC_ACCOUNT_PARAM}=${encodeURIComponent(organicAccountId)}`;
}

export function buildProjectCampaignAnalyticsPath(portal, adAccountId) {
  const base =
    portal === "team" ? teamGrowthBasePath : CLIENT_GROWTH_BASE_PATH;
  return `${base}/campaigns?${GROWTH_AD_ACCOUNT_PARAM}=${encodeURIComponent(adAccountId)}`;
}
