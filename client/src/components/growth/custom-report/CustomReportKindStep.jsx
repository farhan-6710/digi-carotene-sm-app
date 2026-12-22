import { CustomReportSection } from "@/components/growth/custom-report/CustomReportSection";
import { CUSTOM_REPORT_KIND_OPTIONS } from "@/constants/growth/reports/customReport";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

/** Step 1: organic or ads. */
export function CustomReportKindStep({
  values,
  onKindChange,
}) {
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
