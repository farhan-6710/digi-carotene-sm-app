export const ANALYTICS_TAB_PARAM = "tab";

export const ANALYTICS_TABS = [
  { id: "posts", label: "Posts" },
  { id: "clients", label: "Clients" },
  { id: "employees", label: "Team" },
  { id: "agency", label: "Agency" },
];

// The tab in the address, or the first one when it is missing or unknown
export const readAnalyticsTab = (value) =>
  ANALYTICS_TABS.some((tab) => tab.id === value) ? value : ANALYTICS_TABS[0].id;
