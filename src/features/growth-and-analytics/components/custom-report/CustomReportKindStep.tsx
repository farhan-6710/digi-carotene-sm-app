import { CustomReportSection } from "@/features/growth-and-analytics/components/custom-report/CustomReportSection";
import { SegmentButton } from "@/features/growth-and-analytics/components/custom-report/SegmentButton";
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
      <div className="inline-flex gap-1 rounded-full border border-border bg-muted/30 p-1">
        <SegmentButton
          label="Organic"
          active={values.kind === "organic"}
          onClick={() => onKindChange("organic")}
        />
        <SegmentButton
          label="Ads"
          active={values.kind === "ad"}
          onClick={() => onKindChange("ad")}
        />
      </div>
    </CustomReportSection>
  );
}
