import { useMemo } from "react";

import { useSalesDashboardFilters } from "@/hooks/crm/useSalesDashboardFilters";
import { useSalesDashboardQuery } from "@/hooks/crm/useSalesDashboardQuery";
import { buildSalesMetrics } from "@/utils/crm/salesMetrics";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { resolveDateFiltersRange } from "@/utils/shared/dateFiltersUtils";

/** CRM → Overview: period (page picker) + Owner/Source filters → metrics + link scope. */
export function useSalesDashboard(filter) {
  const period = useMemo(() => resolveDateFiltersRange(filter), [filter]);
  const { filters, canViewTeam, setOwnerIds, setSources } = useSalesDashboardFilters();
  const { data, isLoading, error, reload } = useSalesDashboardQuery(period);
  const { owners, ownerOptions, memberName } = useCrmMembers();

  const metrics = useMemo(() => {
    const ownerIds = filters.ownerIds.length ? filters.ownerIds : owners.map((owner) => owner.id);
    return buildSalesMetrics(data, filters, period, ownerIds);
  }, [data, filters, owners, period]);

  const scope = {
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
