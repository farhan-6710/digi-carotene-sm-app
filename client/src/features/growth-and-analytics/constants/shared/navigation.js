export const teamGrowthBasePath = "/team-portal/growth-and-analytics";
export const clientGrowthBasePath = "/client-portal/growth-and-analytics";

function buildGrowthNav(basePath, options = {}) {
  const {
    includeManageAccounts = true,
    includeContentPerformance = true,
    includeCampaignAnalytics = true,
    includeCustomReportBuilder = true,
  } = options;

  const items = [
    { label: "Growth Overview", to: basePath, icon: "dashboard" },
  ];

  if (includeContentPerformance) {
    items.push({
      label: "Content Performance",
      to: `${basePath}/content-performance`,
      icon: "contentPerformance",
    });
  }

  if (includeCampaignAnalytics) {
    items.push({
      label: "Campaign Analytics",
      to: `${basePath}/campaigns`,
      icon: "campaigns",
    });
  }

  if (includeCustomReportBuilder) {
    items.push({
      label: "Custom Report Builder",
      to: `${basePath}/custom-report`,
      icon: "customReport",
    });
  }

  if (includeManageAccounts) {
    items.push({
      label: "Manage Accounts",
      to: `${basePath}/manage-accounts`,
      icon: "manageAccounts",
    });
  }

  return items;
}

/** Team portal Growth sub-links (includes Manage Accounts). */
export const growthNav = buildGrowthNav(teamGrowthBasePath);

/** Client portal Growth sub-links filtered by linked account types. */
export function buildClientGrowthNav(options) {
  const { hasOrganic, hasAds } = options;
  // Before accounts load (or none linked), keep the full read-only set.
  const filterByType = hasOrganic || hasAds;

  return buildGrowthNav(clientGrowthBasePath, {
    includeManageAccounts: false,
    includeCustomReportBuilder: false,
    includeContentPerformance: !filterByType || hasOrganic,
    includeCampaignAnalytics: !filterByType || hasAds,
  });
}

/** Default client Growth nav (both types) — prefer buildClientGrowthNav at runtime. */
export const clientGrowthNav = buildClientGrowthNav({
  hasOrganic: true,
  hasAds: true,
});
