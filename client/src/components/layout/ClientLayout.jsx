import { useAuth } from "@/hooks/auth/useAuth";
import { ChatHeaderButton } from "@/components/chat/ChatHeaderButton";
import { ChatPanelProvider } from "@/providers/ChatPanelProvider";
import { useClientSidebar } from "@/hooks/layout/useClientSidebar";
import { ClientPortalProvider } from "@/providers/ClientPortalProvider";
import { clientGrowthBasePath } from "@/constants/growth/shared/navigation";
import { GrowthPortalProvider } from "@/providers/GrowthPortalProvider";
import { GrowthSelectedAccountProvider } from "@/providers/GrowthSelectedAccountProvider";
import { GrowthSelectedAdAccountProvider } from "@/providers/GrowthSelectedAdAccountProvider";
import { SidebarLayout } from "@/components/layout/SidebarLayout";

function ClientSidebarLayout() {
  const sidebarConfig = useClientSidebar();

  return (
    <SidebarLayout
      sidebarConfig={sidebarConfig}
      accountPath="/client-portal/account"
      headerActions={<ChatHeaderButton />}
      mobileNavDescription="Client portal navigation links and quick actions"
    />
  );
}

export function ClientLayout() {
  const { clientId } = useAuth();

  return (
    <ClientPortalProvider>
      <GrowthPortalProvider
        basePath={clientGrowthBasePath}
        canManageAccounts={false}
      >
        <GrowthSelectedAccountProvider clientId={clientId}>
          <GrowthSelectedAdAccountProvider clientId={clientId}>
            <ChatPanelProvider>
              <ClientSidebarLayout />
            </ChatPanelProvider>
          </GrowthSelectedAdAccountProvider>
        </GrowthSelectedAccountProvider>
      </GrowthPortalProvider>
    </ClientPortalProvider>
  );
}
