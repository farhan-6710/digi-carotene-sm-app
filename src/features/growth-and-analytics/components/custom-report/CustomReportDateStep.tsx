import { CustomReportSection } from "@/features/growth-and-analytics/components/custom-report/CustomReportSection";
import {
  CUSTOM_REPORT_MAX_DAYS,
  CUSTOM_REPORT_PERIOD_OPTIONS,
} from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CustomReportDateStepProps } from "@/features/growth-and-analytics/types/customReportComponents";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { DatePicker } from "@/shared/components/DatePicker";

/** Step 4: preset period or a custom date range. */
export function CustomReportDateStep({
  values,
  onPeriodChange,
  onDateChange,
}: CustomReportDateStepProps) {
  return (
    <CustomReportSection
      title="4. Date range"
      description={
        <>
          Same windows as Content Performance / Campaign Analytics (max{" "}
          {CUSTOM_REPORT_MAX_DAYS} days). Organic totals are for posts{" "}
          <span className="text-foreground">published</span> in the range;
          ads use daily campaign metrics in the range.
        </>
      }
    >
      <div className="mb-3">
        <SegmentedControl label="Period" items={CUSTOM_REPORT_PERIOD_OPTIONS} value={values.periodId} onChange={onPeriodChange} size="sm" />
      </div>
      {values.periodId === "custom" ? (
        <div className="grid max-w-xl gap-4 sm:grid-cols-2">
          <DatePicker
            label="Start date"
            value={values.startDate}
            onChange={(value) => onDateChange("startDate", value)}
          />
          <DatePicker
            label="End date"
            value={values.endDate}
            onChange={(value) => onDateChange("endDate", value)}
          />
        </div>
      ) : null}
    </CustomReportSection>
  );
}
