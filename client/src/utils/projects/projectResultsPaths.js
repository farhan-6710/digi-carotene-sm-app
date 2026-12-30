import {
  AD_ACCOUNT_PARAM,
  SOCIAL_ACCOUNT_PARAM,
} from "@/constants/results/shared/accountUrlParams";
import { CLIENT_RESULTS_PATHS, TEAM_RESULTS_PATHS } from "@/constants/routes/socialMediaRoutes";

export function buildProjectSocialMediaPath(portal, organicAccountId) {
  const paths = portal === "team" ? TEAM_RESULTS_PATHS : CLIENT_RESULTS_PATHS;
  return `${paths.postsPath}?${SOCIAL_ACCOUNT_PARAM}=${encodeURIComponent(organicAccountId)}`;
}

export function buildProjectAdsPath(portal, adAccountId) {
  const paths = portal === "team" ? TEAM_RESULTS_PATHS : CLIENT_RESULTS_PATHS;
  return `${paths.adsPath}?${AD_ACCOUNT_PARAM}=${encodeURIComponent(adAccountId)}`;
}
