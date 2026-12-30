import { CLIENT_RESULTS_PATHS, TEAM_RESULTS_PATHS } from "@/constants/routes/socialMediaRoutes";

const OVERVIEW_TAB = { id: "overview", label: "Overview" };
const POSTS_TAB = { id: "posts", label: "Posts" };
const ADS_TAB = { id: "ads", label: "Ads" };

// The social media and ads pages in the team portal: two links in the sidebar
export const TEAM_RESULTS_PORTAL = {
  paths: TEAM_RESULTS_PATHS,
  headings: { social: "Social media", ads: "Ads" },
  descriptions: {
    social: "See how the accounts of your clients grow, and which posts do well.",
    ads: "See what the ads of your clients cost, and what they bring in.",
  },
  tabs: [
    { ...OVERVIEW_TAB, to: TEAM_RESULTS_PATHS.overviewPath },
    { ...POSTS_TAB, to: TEAM_RESULTS_PATHS.postsPath },
  ],
  canManageAccounts: true,
};

// The same pages in the client portal: one link, Results, with the ads as a tab
export const CLIENT_RESULTS_PORTAL = {
  paths: CLIENT_RESULTS_PATHS,
  headings: { social: "Results", ads: "Results" },
  descriptions: {
    social: "See how your accounts grow, and which posts do well.",
    ads: "See what your ads cost, and what they bring in.",
  },
  tabs: [
    { ...OVERVIEW_TAB, to: CLIENT_RESULTS_PATHS.overviewPath },
    { ...POSTS_TAB, to: CLIENT_RESULTS_PATHS.postsPath },
    { ...ADS_TAB, to: CLIENT_RESULTS_PATHS.adsPath },
  ],
  canManageAccounts: false,
};
