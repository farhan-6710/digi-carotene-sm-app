import { useCallback } from "react";

import type { SalesDashboardData, SalesPeriod } from "@/features/analytics/types/types";
import { fetchSalesDashboardData } from "@/services/analytics/salesDashboardService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: SalesDashboardData = { leads: [], history: [], activities: [] };

/** Loads leads, stage history and activities for the period (refetches when it changes). */
export function useSalesDashboardQuery(period: SalesPeriod) {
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
