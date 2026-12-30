import { CLIENT_GROWTH_PORTAL } from "@/constants/results/shared/resultsPortals";

// The tabs of Results that fit the accounts of the client. Without any account all of them stay
export function getClientGrowthTabs({ hasOrganic, hasAds }) {
  if (hasOrganic === hasAds) return CLIENT_GROWTH_PORTAL.tabs;
  const hiddenId = hasOrganic ? "ads" : "posts";
  return CLIENT_GROWTH_PORTAL.tabs.filter((tab) => tab.id !== hiddenId);
}
