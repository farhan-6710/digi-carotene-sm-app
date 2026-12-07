import { DUMMY_REPORTS } from "@/features/growth-and-analytics/constants/reports/reportsData";

export function useGrowthReports() {
  return {
    reports: DUMMY_REPORTS,
    isLoading: false,
    error: null,
  };
}
