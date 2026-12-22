import { useCallback } from "react";

import { fetchSalesDashboardData } from "@/services/crm/salesDashboardService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY = { leads: [], history: [], activities: [] };

/** Loads leads, stage history and activities for the period (refetches when it changes). */
export function useSalesDashboardQuery(period) {
  const fromTime = period?.from.getTime() ?? null;
  const toTime = period?.to.getTime() ?? null;

  const load = useCallback(
    () =>
      fetchSalesDashboardData(
        fromTime === null || toTime === null
          ? null
          : { from: new Date(fromTime), to: new Date(toTime) },
      ),
    [fromTime, toTime],
  );

  return useFetch(load, EMPTY);
}
