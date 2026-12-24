import { CLIENT_GROWTH_PATHS, TEAM_GROWTH_PATHS } from "@/constants/routes/socialMediaRoutes";

const OVERVIEW_TAB = { id: "overview", label: "Overview" };
const POSTS_TAB = { id: "posts", label: "Posts" };
const ADS_TAB = { id: "ads", label: "Ads" };

// The social media and ads pages in the team portal: two links in the sidebar
export const TEAM_GROWTH_PORTAL = {
  paths: TEAM_GROWTH_PATHS,
  headings: { social: "Social media", ads: "Ads" },
  descriptions: {
    social: "How the social media accounts of your clients are doing: followers, reach and posts.",
    ads: "What the ads of your clients cost, and what they bring in.",
  },
  tabs: [
    { ...OVERVIEW_TAB, to: TEAM_GROWTH_PATHS.overviewPath },
    { ...POSTS_TAB, to: TEAM_GROWTH_PATHS.postsPath },
  ],
  canManageAccounts: true,
};

// The same pages in the client portal: one link, Results, with the ads as a tab
export const CLIENT_GROWTH_PORTAL = {
  paths: CLIENT_GROWTH_PATHS,
  headings: { social: "Results", ads: "Results" },
  descriptions: {
    social: "How your social media accounts are doing: followers, reach and posts.",
    ads: "What your ads cost, and what they bring in.",
  },
  tabs: [
    { ...OVERVIEW_TAB, to: CLIENT_GROWTH_PATHS.overviewPath },
    { ...POSTS_TAB, to: CLIENT_GROWTH_PATHS.postsPath },
    { ...ADS_TAB, to: CLIENT_GROWTH_PATHS.adsPath },
  ],
  canManageAccounts: false,
};
