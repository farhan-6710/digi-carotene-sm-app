import { useMemo } from "react";

import { useSalesDashboardFilters } from "@/features/crm/hooks/useSalesDashboardFilters";
import { useSalesDashboardQuery } from "@/features/crm/hooks/useSalesDashboardQuery";
import { buildSalesMetrics } from "@/features/crm/utils/salesMetrics";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { resolveDateFiltersTwoRange } from "@/shared/utils/dateFiltersTwoUtils";

/** CRM → Overview: period (page picker) + Owner/Source filters → metrics + link scope. */
export function useSalesDashboard(filter) {
  const period = useMemo(() => resolveDateFiltersTwoRange(filter), [filter]);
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
