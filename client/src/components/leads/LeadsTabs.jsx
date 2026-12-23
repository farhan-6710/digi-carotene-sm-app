import { useLocation } from "react-router";

import { PageTabs } from "@/components/shared/PageTabs";
import { LEADS_BOARD_PATH, LEADS_PATH } from "@/constants/routes/crmRoutes";

// The tabs above the leads: a list or a board. The filters go along to the other one
export function LeadsTabs({ activeId }) {
  const { search } = useLocation();
  const tabs = [
    { id: "list", label: "List", to: LEADS_PATH + search },
    { id: "board", label: "Board", to: LEADS_BOARD_PATH + search },
  ];

  return <PageTabs label="Lead views" items={tabs} activeId={activeId} />;
}
