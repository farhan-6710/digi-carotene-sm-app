import { CustomReportSection } from "@/features/growth-and-analytics/components/custom-report/CustomReportSection";
import {
  AD_PLATFORM_ORDER,
  ORGANIC_PLATFORM_ORDER,
} from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CustomReportPlatformStepProps } from "@/features/growth-and-analytics/types/customReportComponents";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";
import {
  adAccountKindLabel,
  organicPlatformLabel,
} from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Step 2: platform filter for the account list. */
export function CustomReportPlatformStep({
  values,
  onPlatformChange,
}: CustomReportPlatformStepProps) {
  const isOrganic = values.kind === "organic";
  const items = (isOrganic ? ORGANIC_PLATFORM_ORDER : AD_PLATFORM_ORDER).map((platform) => ({
    id: platform,
    label: isOrganic ? organicPlatformLabel(platform as GrowthPlatform) : adAccountKindLabel(platform as AdAccountKind),
  }));

  return (
    <CustomReportSection title="2. Platform" description="Filter accounts by platform.">
      <SegmentedControl label="Platform" items={items} value={values.platform} onChange={onPlatformChange} size="sm" />
    </CustomReportSection>
  );
}
