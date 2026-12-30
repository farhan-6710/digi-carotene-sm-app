import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { CLIENT_ACCOUNT_PAGE, CLIENT_PHONE_BAR, CLIENT_SIDEBAR } from "@/constants/layout/clientSidebar";
import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { CLIENT_ACCOUNT_PATH } from "@/constants/routes/clientPortalRoutes";

const SEARCH_PAGES = [...CLIENT_SIDEBAR.flatMap((group) => group.links), CLIENT_ACCOUNT_PAGE];

// The frame around every page of the client portal
export function ClientLayout() {
  return (
    <SidebarLayout
      homePath={CLIENT_HOME}
      portalName="Client portal"
      sidebar={CLIENT_SIDEBAR}
      phoneBar={CLIENT_PHONE_BAR}
      header={{ search: { pages: SEARCH_PAGES }, accountPath: CLIENT_ACCOUNT_PATH }}
    />
  );
}
