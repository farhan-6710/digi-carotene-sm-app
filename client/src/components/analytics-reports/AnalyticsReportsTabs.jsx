import { PageTabs } from "@/components/shared/PageTabs";
import {
  CLIENT_REPORT_PDF_PATH,
  CLIENTS_REPORT_PATH,
  POSTS_REPORT_PATH,
  SALES_REPORT_PATH,
  TEAM_REPORT_PATH,
} from "@/constants/routes/analyticsReportsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

// needs: the page its numbers come from. Without it the report would be empty
const TABS = [
  { id: "posts", label: "Posts", to: POSTS_REPORT_PATH, needs: "posts.read" },
  { id: "clients", label: "Clients", to: CLIENTS_REPORT_PATH, needs: "posts.read" },
  { id: "team", label: "Team", to: TEAM_REPORT_PATH, needs: "posts.read" },
  { id: "sales", label: "Sales", to: SALES_REPORT_PATH, needs: "leads.read" },
  { id: "client-report", label: "Client report (PDF)", to: CLIENT_REPORT_PDF_PATH, needs: "results.read" },
];

// The tabs above the reports, only those that this role may open. One alone needs no tabs
export function AnalyticsReportsTabs({ activeId }) {
  const { can } = usePermission();
  const tabs = TABS.filter((tab) => can("reports.read") && can(tab.needs));

  return tabs.length > 1 ? <PageTabs label="Analytics & Reports" items={tabs} activeId={activeId} /> : null;
}
