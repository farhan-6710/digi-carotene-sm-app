import { useQuery } from "@tanstack/react-query";
import { ClockAlert, UserPlus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchLeadCounts } from "@/services/crm/leadCountsService";

// A count that did not load shows "—", never 0
const countText = (count) => String(count ?? "—");

// "New leads today" and "Overdue follow-ups", both linking to CRM Today. Only for roles that may read the CRM
export function TeamCrmStatCards() {
  const { can } = usePermissions();
  const { teamMemberId } = useAuth();
  const canReadLeads = can("crm.read");

  // Count the leads using the leads API. A sales executive gets the numbers of their own leads
  const counts = useQuery({
    queryKey: QUERY_KEYS.LEADS_COUNTS,
    queryFn: fetchLeadCounts,
    enabled: canReadLeads && Boolean(teamMemberId),
  });

  if (!canReadLeads) return null;

  return (
    <>
      {counts.error ? <ErrorBanner message={counts.error.message} onRetry={() => void counts.refetch()} /> : null}
      <StatsCards
        isLoading={counts.isLoading}
        cards={[
          {
            id: "new-leads-today",
            label: "New leads today",
            value: countText(counts.data?.new_today),
            description: "Created since this morning (IST)",
            icon: UserPlus,
            href: TODAY_PATH,
          },
          {
            id: "overdue-follow-ups",
            label: "Overdue follow-ups",
            value: countText(counts.data?.overdue),
            description: "Open leads whose next step is past due",
            icon: ClockAlert,
            href: TODAY_PATH,
          },
        ]}
      />
    </>
  );
}
