import { useQuery } from "@tanstack/react-query";
import { ClockAlert, UserPlus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchNewLeadsCount, fetchOverdueLeadsCount } from "@/services/crm/crmCountsService";
import { istDateString } from "@/utils/crm/istDateUtils";

// A count that did not load shows "—", never 0
const countText = (count) => String(count ?? "—");

// Supabase gives no reason when a count fails
const NOT_COUNTED = "Could not load the numbers of the CRM.";

// "New leads today" and "Overdue follow-ups", both linking to CRM Today. Only for roles that may read the CRM
export function TeamCrmStatCards() {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const canReadLeads = can("crm.read");
  const enabled = canReadLeads && Boolean(teamMemberId);
  // A sales executive counts only their own leads
  const ownerId = teamRole === "sales_executive" ? teamMemberId : null;

  // Count the leads that were added since midnight in India
  const newLeads = useQuery({
    queryKey: QUERY_KEYS.NEW_LEADS_COUNT(ownerId),
    queryFn: () => fetchNewLeadsCount(new Date(`${istDateString()}T00:00:00+05:30`), ownerId),
    enabled,
  });
  // Count the open leads whose next step is past due
  const overdueLeads = useQuery({
    queryKey: QUERY_KEYS.OVERDUE_LEADS_COUNT(ownerId),
    queryFn: () => fetchOverdueLeadsCount(ownerId),
    enabled,
  });

  if (!canReadLeads) return null;

  const failed = [newLeads, overdueLeads].filter((count) => count.isError);
  const retry = () => failed.forEach((count) => void count.refetch());

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message || NOT_COUNTED} onRetry={retry} /> : null}
      <StatsCards
        isLoading={newLeads.isLoading || overdueLeads.isLoading}
        cards={[
          {
            id: "new-leads-today",
            label: "New leads today",
            value: countText(newLeads.data),
            description: "Created since this morning (IST)",
            icon: UserPlus,
            href: TODAY_PATH,
          },
          {
            id: "overdue-follow-ups",
            label: "Overdue follow-ups",
            value: countText(overdueLeads.data),
            description: "Open leads whose next step is past due",
            icon: ClockAlert,
            href: TODAY_PATH,
          },
        ]}
      />
    </>
  );
}
