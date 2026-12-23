import { CustomReportSection } from "@/components/growth/custom-report/CustomReportSection";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { ORGANIC_PLATFORM_ORDER, AD_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";

// Step 2: platform filter for the account list
export function CustomReportPlatformStep({
  values,
  onPlatformChange,
}) {
  const isOrganic = values.kind === "organic";
  const items = (isOrganic ? ORGANIC_PLATFORM_ORDER : AD_PLATFORM_ORDER).map((platform) => ({
    id: platform,
    label: PLATFORM_LABEL[platform],
  }));

  return (
    <CustomReportSection title="2. Platform" description="Filter accounts by platform.">
      <SegmentedControl label="Platform" items={items} value={values.platform} onChange={onPlatformChange} size="sm" />
    </CustomReportSection>
  );
}
