import { useMemo } from "react";

import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { CLIENT_GROWTH_PORTAL } from "@/constants/growth/shared/growthPortals";
import { CLIENT_ACCOUNT_PAGE, CLIENT_PHONE_BAR, CLIENT_SIDEBAR } from "@/constants/layout/clientSidebar";
import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { CLIENT_ACCOUNT_PATH } from "@/constants/routes/clientPortalRoutes";
import { BRAND } from "@/constants/shared/brand";
import { useAuth } from "@/hooks/auth/useAuth";
import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { GrowthSelectedOrganicAccountProvider } from "@/providers/GrowthSelectedOrganicAccountProvider";
import { GrowthPortalContext } from "@/providers/growthPortalContext";
import { getClientGrowthTabs } from "@/utils/client-portal/clientGrowthTabs";

const SEARCH_PAGES = [...CLIENT_SIDEBAR.flatMap((group) => group.links), CLIENT_ACCOUNT_PAGE];

// The frame around every page of the client portal, with the social media and ad accounts of this client
export function ClientLayout() {
  const { clientId } = useAuth();
  const { hasOrganic, hasAds } = useClientGrowthAccounts();
  const growthPortal = useMemo(
    () => ({ ...CLIENT_GROWTH_PORTAL, tabs: getClientGrowthTabs({ hasOrganic, hasAds }) }),
    [hasOrganic, hasAds],
  );

  return (
    <GrowthPortalContext.Provider value={growthPortal}>
      <GrowthSelectedOrganicAccountProvider clientId={clientId}>
        <GrowthSelectedAdAccountProvider clientId={clientId}>
          <SidebarLayout
            homePath={CLIENT_HOME}
            portalLabel={BRAND.portals.client.label}
            sidebar={CLIENT_SIDEBAR}
            phoneBar={CLIENT_PHONE_BAR}
            header={{ search: { pages: SEARCH_PAGES }, accountPath: CLIENT_ACCOUNT_PATH }}
          />
        </GrowthSelectedAdAccountProvider>
      </GrowthSelectedOrganicAccountProvider>
    </GrowthPortalContext.Provider>
  );
}
