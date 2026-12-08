import { useMemo, useState } from "react";

import { ACTIVITY_BUCKET_COUNT } from "@/features/crm/constants/overview";
import { useSalesDashboardFilters } from "@/features/crm/hooks/useSalesDashboardFilters";
import { useSalesDashboardQuery } from "@/features/crm/hooks/useSalesDashboardQuery";
import type { ActivityGrain } from "@/features/crm/types/overviewTypes";
import { activityTrend, bucketStart } from "@/features/crm/utils/activityTrendUtils";
import { scopeLeads } from "@/features/crm/utils/salesPeriodUtils";

/** Its own range (last six periods), independent of the page date filter. */
export function useActivityTrend() {
  const [grain, setGrain] = useState<ActivityGrain>("month");
  const { filters } = useSalesDashboardFilters();
  const first = bucketStart(grain, ACTIVITY_BUCKET_COUNT - 1, new Date());
  const period = useMemo(() => ({ from: new Date(`${first}T00:00:00+05:30`), to: new Date() }), [first]);
  const query = useSalesDashboardQuery(period);

  const buckets = useMemo(() => {
    const leads = scopeLeads(query.data.leads, filters);
    const ids = new Set(leads.map((lead) => lead.id));
    return activityTrend(
      {
        leads,
        history: query.data.history.filter((row) => ids.has(row.lead_id)),
        activities: query.data.activities.filter((row) => ids.has(row.lead_id)),
      },
      grain,
      ACTIVITY_BUCKET_COUNT,
    );
  }, [query.data, filters, grain]);

  return { grain, setGrain, buckets, isLoading: query.isLoading, error: query.error, reload: query.reload };
}
