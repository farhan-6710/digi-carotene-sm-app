import { useContext } from "react";

import { PageTabs } from "@/components/shared/PageTabs";
import { GrowthPortalContext } from "@/providers/growthPortalContext";

// The tabs above the social media pages. In the client portal the ads are a tab here too, for the team a page of their own
export function GrowthTabs({ activeId }) {
  const { tabs } = useContext(GrowthPortalContext);
  if (!tabs.some((tab) => tab.id === activeId)) return null;

  return <PageTabs label="Results" items={tabs} activeId={activeId} />;
}
