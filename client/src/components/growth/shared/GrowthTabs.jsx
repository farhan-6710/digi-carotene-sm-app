import { useContext } from "react";
import { useSearchParams } from "react-router";

import { PageTabs } from "@/components/shared/PageTabs";
import { PERIOD_PARAM } from "@/constants/growth/social-media/socialMedia";
import { GrowthPortalContext } from "@/providers/growthPortalContext";

// The tabs above the social media pages. In the client portal the ads are a tab here too, for the team a page of their own
export function GrowthTabs({ activeId }) {
  const { tabs } = useContext(GrowthPortalContext);
  const [searchParams] = useSearchParams();
  const period = searchParams.get(PERIOD_PARAM);
  if (!tabs.some((tab) => tab.id === activeId)) return null;

  // Another tab keeps the chosen period
  const items = period ? tabs.map((tab) => ({ ...tab, to: `${tab.to}?${PERIOD_PARAM}=${period}` })) : tabs;
  return <PageTabs label="Results" items={items} activeId={activeId} />;
}
