import { useMemo } from "react";

import { useSalesDashboardFilters } from "@/features/analytics/hooks/useSalesDashboardFilters";
import { useSalesDashboardQuery } from "@/features/analytics/hooks/useSalesDashboardQuery";
import type { SalesLinkScope } from "@/features/analytics/utils/salesLeadLinks";
import { buildSalesMetrics } from "@/features/analytics/utils/salesMetrics";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import type { DateFiltersTwoFilterState } from "@/shared/types/formControls";
import { resolveDateFiltersTwoRange } from "@/shared/utils/dateFiltersTwoUtils";

/** Analytics → Sales: period (page picker) + Owner/Source filters → metrics + link scope. */
export function useSalesDashboard(filter: DateFiltersTwoFilterState) {
  const period = useMemo(() => resolveDateFiltersTwoRange(filter), [filter]);
  const { filters, canViewTeam, setOwnerIds, setSources } = useSalesDashboardFilters();
  const { data, isLoading, error, reload } = useSalesDashboardQuery(period);
  const { owners, ownerOptions, memberName } = useCrmMembers();

  const metrics = useMemo(() => {
    const ownerIds = filters.ownerIds.length ? filters.ownerIds : owners.map((owner) => owner.id);
    return buildSalesMetrics(data, filters, period, ownerIds);
  }, [data, filters, owners, period]);

  const scope: SalesLinkScope = {
    filters,
    period,
    isThisMonth: filter.mode === "period" && filter.period === "this_month",
  };

  return {
    metrics,
    scope,
    hasLeads: data.leads.length > 0,
    filters,
    canViewTeam,
    ownerOptions,
    memberName,
    setOwnerIds,
    setSources,
    isLoading,
    error,
    reload,
  };
}
