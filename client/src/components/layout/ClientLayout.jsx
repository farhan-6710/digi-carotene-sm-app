import { useAuth } from "@/hooks/auth/useAuth";
import { ChatHeaderButton } from "@/components/chat/ChatHeaderButton";
import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { clientGrowthBasePath } from "@/constants/growth/shared/navigation";
import { GrowthPortalProvider } from "@/providers/GrowthPortalProvider";
import { GrowthSelectedAccountProvider } from "@/providers/GrowthSelectedAccountProvider";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { getClientSidebar } from "@/utils/layout/clientSidebar";

// The sidebar and header of the client portal
function ClientSidebarLayout() {
  const { hasOrganic, hasAds, isLoading } = useClientGrowthAccounts();

  // While the accounts load, show every Growth link, so the sidebar does not jump
  const sidebarConfig = getClientSidebar({ hasOrganic: isLoading || hasOrganic, hasAds: isLoading || hasAds });

  return (
    <SidebarLayout
      sidebarConfig={sidebarConfig}
      accountPath="/client-portal/account"
      headerActions={<ChatHeaderButton />}
      mobileNavDescription="Client portal navigation links and quick actions"
    />
  );
}

// The frame around every page of the client portal, with the Growth accounts of this client
export function ClientLayout() {
  const { clientId } = useAuth();

  return (
    <GrowthPortalProvider basePath={clientGrowthBasePath} canManageAccounts={false}>
      <GrowthSelectedAccountProvider clientId={clientId}>
        <GrowthSelectedAdAccountProvider clientId={clientId}>
          <ClientSidebarLayout />
        </GrowthSelectedAdAccountProvider>
      </GrowthSelectedAccountProvider>
    </GrowthPortalProvider>
  );
}
