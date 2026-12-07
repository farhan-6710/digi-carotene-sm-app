import type { GrowthGenerateReportButtonProps } from "@/features/growth-and-analytics/types/components";
import { Button } from "@/shared/ui/button";

/** "Generate Report" button in growth page filter bars. */
export function GrowthGenerateReportButton({ isGenerating, disabled, onClick }: GrowthGenerateReportButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={isGenerating || disabled}
      className="w-full rounded-full sm:w-auto"
    >
      {isGenerating ? "Saving..." : "Generate Report"}
    </Button>
  );
}
