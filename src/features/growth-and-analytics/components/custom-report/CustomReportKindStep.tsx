import { CustomReportSection } from "@/features/growth-and-analytics/components/custom-report/CustomReportSection";
import { CUSTOM_REPORT_KIND_OPTIONS } from "@/features/growth-and-analytics/constants/reports/customReport";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import type { CustomReportKindStepProps } from "@/features/growth-and-analytics/types/customReportComponents";

/** Step 1: organic or ads. */
export function CustomReportKindStep({
  values,
  onKindChange,
}: CustomReportKindStepProps) {
  return (
    <CustomReportSection
      title="1. Account type"
      description={
        <>
          Organic social or paid ads — one report kind at a time.
        </>
      }
    >
      <SegmentedControl label="Account type" items={CUSTOM_REPORT_KIND_OPTIONS} value={values.kind} onChange={onKindChange} size="sm" />
    </CustomReportSection>
  );
}
