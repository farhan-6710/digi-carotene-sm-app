import {
  clientGrowthBasePath,
  teamGrowthBasePath,
} from "@/constants/growth/shared/navigation";
import {
  GROWTH_AD_ACCOUNT_PARAM,
  GROWTH_ORGANIC_ACCOUNT_PARAM,
} from "@/constants/growth/shared/growthUrlParams";

export function buildProjectContentPerformancePath(portal, organicAccountId) {
  const base =
    portal === "team" ? teamGrowthBasePath : clientGrowthBasePath;
  return `${base}/content-performance?${GROWTH_ORGANIC_ACCOUNT_PARAM}=${encodeURIComponent(organicAccountId)}`;
}

export function buildProjectCampaignAnalyticsPath(portal, adAccountId) {
  const base =
    portal === "team" ? teamGrowthBasePath : clientGrowthBasePath;
  return `${base}/campaigns?${GROWTH_AD_ACCOUNT_PARAM}=${encodeURIComponent(adAccountId)}`;
}
