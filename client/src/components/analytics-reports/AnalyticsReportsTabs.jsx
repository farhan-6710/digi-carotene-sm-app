import { PageTabs } from "@/components/shared/PageTabs";
import {
  CLIENT_REPORT_PDF_PATH,
  CLIENTS_REPORT_PATH,
  POSTS_REPORT_PATH,
  SALES_REPORT_PATH,
  TEAM_REPORT_PATH,
} from "@/constants/routes/analyticsReportsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

const TABS = [
  { id: "posts", label: "Posts", to: POSTS_REPORT_PATH, needs: "projects.read" },
  { id: "clients", label: "Clients", to: CLIENTS_REPORT_PATH, needs: "projects.read" },
  { id: "team", label: "Team", to: TEAM_REPORT_PATH, needs: "projects.read" },
  { id: "sales", label: "Sales", to: SALES_REPORT_PATH, needs: "crm.read" },
  { id: "client-report", label: "Client report (PDF)", to: CLIENT_REPORT_PDF_PATH, needs: "projects.read" },
];

// The tabs above the reports, only those that this role may open. One alone needs no tabs
export function AnalyticsReportsTabs({ activeId }) {
  const { can } = usePermissions();
  const tabs = TABS.filter((tab) => can(tab.needs));

  return tabs.length > 1 ? <PageTabs label="Analytics & Reports" items={tabs} activeId={activeId} /> : null;
}
