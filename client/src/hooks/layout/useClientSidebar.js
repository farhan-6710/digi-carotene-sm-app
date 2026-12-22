import { useMemo } from "react";

import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { clientNav } from "@/constants/layout/clientNavigation";
import { clientSidebarLinks } from "@/constants/layout/clientSidebarLinks";
import { buildClientGrowthNav } from "@/constants/growth/shared/navigation";

const CLIENT_GROWTH_BASE = "/client-portal/growth-and-analytics";

export function useClientSidebar() {
  const { hasOrganic, hasAds, isLoading } = useClientGrowthAccounts();

  return useMemo(() => {
    // While loading, show the full set so the sidebar doesn't flash.
    const growthChildren = buildClientGrowthNav({
      hasOrganic: isLoading || hasOrganic,
      hasAds: isLoading || hasAds,
    }).map(({ label, to }) => ({ label, to }));

    const nav = clientNav.map((item) => {
      if (!item.to.startsWith(CLIENT_GROWTH_BASE)) {
        return item;
      }
      return {
        ...item,
        children: growthChildren,
      };
    });

    return {
      ...clientSidebarLinks,
      nav,
    };
  }, [hasAds, hasOrganic, isLoading]);
}
