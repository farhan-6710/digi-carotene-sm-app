import { useCallback } from "react";
import { ClockAlert, UserPlus } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TODAY_PATH } from "@/features/crm/constants/routes";
import { istDateString } from "@/features/crm/utils/istDateUtils";
import { fetchNewLeadsCount, fetchOverdueLeadsCount } from "@/services/crm/crmCountsService";
import { StatsCards } from "@/shared/components/StatsCards";
import { useFetch } from "@/shared/hooks/useFetch";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { EMPTY_CRM_COUNTS } from "@/features/team-dashboard/constants/teamCrmStats";

/** "New leads today" and "Overdue follow-ups", both linking to CRM Today. */
export function TeamCrmStatCards() {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const ownerId = teamRole === "sales_executive" ? teamMemberId : null;

  const load = useCallback(async () => {
    if (!teamMemberId) return EMPTY_CRM_COUNTS;
    const start = new Date(`${istDateString()}T00:00:00+05:30`);
    const [fresh, overdue] = await Promise.all([
      fetchNewLeadsCount(start, ownerId),
      fetchOverdueLeadsCount(ownerId),
    ]);
    return { fresh, overdue };
  }, [ownerId, teamMemberId]);

  const { data, isLoading } = useFetch(load, EMPTY_CRM_COUNTS);
  if (!can("crm.read")) return null;

  return (
    <StatsCards
      isLoading={isLoading}
      cards={[
        {
          id: "new-leads-today",
          label: "New leads today",
          value: String(data.fresh),
          description: "Created since this morning (IST)",
          icon: UserPlus,
          href: TODAY_PATH,
        },
        {
          id: "overdue-follow-ups",
          label: "Overdue follow-ups",
          value: String(data.overdue),
          description: "Open leads whose next step is past due",
          icon: ClockAlert,
          href: TODAY_PATH,
        },
      ]}
    />
  );
}
