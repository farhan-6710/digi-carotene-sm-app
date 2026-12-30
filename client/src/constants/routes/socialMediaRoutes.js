import {
  CLIENT_RESULTS_ADS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_RESULTS_POSTS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const SOCIAL_MEDIA_PATH = `${TEAM_PORTAL_BASE_PATH}/social-media`;
export const SOCIAL_MEDIA_POSTS_PATH = `${SOCIAL_MEDIA_PATH}/posts`;
export const ADS_PATH = `${TEAM_PORTAL_BASE_PATH}/ads`;

// Where the social media and ads pages are in each portal. Both portals show the same pages
export const TEAM_RESULTS_PATHS = { overviewPath: SOCIAL_MEDIA_PATH, postsPath: SOCIAL_MEDIA_POSTS_PATH, adsPath: ADS_PATH };
export const CLIENT_RESULTS_PATHS = {
  overviewPath: CLIENT_RESULTS_PATH,
  postsPath: CLIENT_RESULTS_POSTS_PATH,
  adsPath: CLIENT_RESULTS_ADS_PATH,
};
