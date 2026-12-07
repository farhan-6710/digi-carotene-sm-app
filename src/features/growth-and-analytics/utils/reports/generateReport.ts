import type { CreateGrowthReportInput } from "@/features/growth-and-analytics/types/reports";
import { showToast } from "@/shared/utils/showToast";

export async function saveGrowthReport(input: CreateGrowthReportInput) {
  void input;
  showToast("success", "Report generated (preview — demo data only).");
}
