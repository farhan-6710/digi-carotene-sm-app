import { useState } from "react";

import type { CreateGrowthReportInput } from "@/features/growth-and-analytics/types/reports";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { saveGrowthReport } from "@/features/growth-and-analytics/utils/reports/generateReport";
import { resolveGrowthReportPeriod } from "@/features/growth-and-analytics/utils/shared/reportPeriod";

/** Saves a growth report for the selected range, with a busy flag for the button. */
export function useSaveGrowthReport(range: GrowthDateRange) {
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const saveReport = async (
    report: Omit<CreateGrowthReportInput, "periodStart" | "periodEnd">,
  ) => {
    const { periodStart, periodEnd } = resolveGrowthReportPeriod(range);
    setIsGeneratingReport(true);
    try {
      await saveGrowthReport({ ...report, periodStart, periodEnd });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return { isGeneratingReport, saveReport };
}
