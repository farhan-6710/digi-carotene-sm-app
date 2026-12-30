import { CLIENT_RESULTS_PORTAL } from "@/constants/results/shared/resultsPortals";

// The tabs of Results that fit the accounts of the client. Without any account all of them stay
export function getClientResultsTabs({ hasOrganic, hasAds }) {
  if (hasOrganic === hasAds) return CLIENT_RESULTS_PORTAL.tabs;
  const hiddenId = hasOrganic ? "ads" : "posts";
  return CLIENT_RESULTS_PORTAL.tabs.filter((tab) => tab.id !== hiddenId);
}
