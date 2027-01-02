import { useSearchParams } from "react-router";

import { PageTabs } from "@/components/shared/PageTabs";
import { PERIOD_PARAM } from "@/constants/results/social-media/socialMedia";
import { CLIENT_RESULTS_PORTAL } from "@/constants/results/shared/resultsPortals";
import { useAuth } from "@/hooks/auth/useAuth";
import { useResultsPortal } from "@/hooks/results/shared/useResultsPortal";
import { useSelectedAdAccount } from "@/hooks/results/shared/useSelectedAdAccount";
import { useSelectedSocialAccount } from "@/hooks/results/shared/useSelectedSocialAccount";

// The tabs of Results that fit the accounts of the client. Without any account all of them stay
function getClientResultsTabs({ hasOrganic, hasAds }) {
  if (hasOrganic === hasAds) return CLIENT_RESULTS_PORTAL.tabs;
  const hiddenId = hasOrganic ? "ads" : "posts";
  return CLIENT_RESULTS_PORTAL.tabs.filter((tab) => tab.id !== hiddenId);
}

// The tabs above the social media pages. In the client portal the ads are a tab here too, for the team a page of their own
export function ResultsTabs({ activeId }) {
  const { isClient } = useAuth();
  const portal = useResultsPortal();
  const hasOrganic = useSelectedSocialAccount().hasAccounts;
  const hasAds = useSelectedAdAccount().hasAccounts;
  // A client sees only the tabs that fit their accounts
  const tabs = isClient ? getClientResultsTabs({ hasOrganic, hasAds }) : portal.tabs;
  const [searchParams] = useSearchParams();
  const period = searchParams.get(PERIOD_PARAM);
  if (!tabs.some((tab) => tab.id === activeId)) return null;

  // Another tab keeps the chosen period
  const items = period ? tabs.map((tab) => ({ ...tab, to: `${tab.to}?${PERIOD_PARAM}=${period}` })) : tabs;
  return <PageTabs label="Results" items={items} activeId={activeId} />;
}
