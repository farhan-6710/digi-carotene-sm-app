import type { ReportType } from "@/features/growth-and-analytics/types/reports";

import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import {
  REPORT_TYPE_PARAM,
  parseReportType,
} from "@/features/growth-and-analytics/utils/reports/reportsFilter";

export function useReportsFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeType = useMemo(
    () => parseReportType(searchParams.get(REPORT_TYPE_PARAM)),
    [searchParams],
  );

  const setActiveType = useCallback(
    (type: ReportType | "all") => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set(REPORT_TYPE_PARAM, type);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { activeType, setActiveType };
}
