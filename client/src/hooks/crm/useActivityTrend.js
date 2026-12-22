import { useMemo, useState } from "react";

import { ACTIVITY_BUCKET_COUNT } from "@/constants/crm/overview";
import { useSalesDashboardFilters } from "@/hooks/crm/useSalesDashboardFilters";
import { useSalesDashboardQuery } from "@/hooks/crm/useSalesDashboardQuery";
import { activityTrend, bucketStart } from "@/utils/crm/activityTrendUtils";
import { scopeLeads } from "@/utils/crm/salesPeriodUtils";

/** Its own range (last six periods), independent of the page date filter. */
export function useActivityTrend() {
  const [grain, setGrain] = useState("month");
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
