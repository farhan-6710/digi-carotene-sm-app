import { AppLayout } from "@/components/layout/AppLayout";
import { CLIENT_HEADER_PAGES, CLIENT_SIDEBAR } from "@/constants/layout/clientSidebar";
import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { CLIENT_ACCOUNT_PATH, CLIENT_NOTIFICATIONS_PATH } from "@/constants/routes/clientPortalRoutes";

const SEARCH_PAGES = [...CLIENT_SIDEBAR.flatMap((group) => group.links), ...CLIENT_HEADER_PAGES];

// The frame around every page of the client portal
export function ClientLayout() {
  return (
    <AppLayout
      homePath={CLIENT_HOME}
      portalName="Client portal"
      sidebar={CLIENT_SIDEBAR}
      header={{
        search: { pages: SEARCH_PAGES },
        accountPath: CLIENT_ACCOUNT_PATH,
        notificationsPath: CLIENT_NOTIFICATIONS_PATH,
      }}
    />
  );
}
