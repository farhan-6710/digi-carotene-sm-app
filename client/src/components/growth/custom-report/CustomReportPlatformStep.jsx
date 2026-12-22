import { CustomReportSection } from "@/components/growth/custom-report/CustomReportSection";
import {
  AD_PLATFORM_ORDER,
  ORGANIC_PLATFORM_ORDER,
} from "@/constants/growth/reports/customReport";
import {
  adAccountKindLabel,
  organicPlatformLabel,
} from "@/utils/growth/shared/platformConfig";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

/** Step 2: platform filter for the account list. */
export function CustomReportPlatformStep({
  values,
  onPlatformChange,
}) {
  const isOrganic = values.kind === "organic";
  const items = (isOrganic ? ORGANIC_PLATFORM_ORDER : AD_PLATFORM_ORDER).map((platform) => ({
    id: platform,
    label: isOrganic ? organicPlatformLabel(platform) : adAccountKindLabel(platform),
  }));

  return (
    <CustomReportSection title="2. Platform" description="Filter accounts by platform.">
      <SegmentedControl label="Platform" items={items} value={values.platform} onChange={onPlatformChange} size="sm" />
    </CustomReportSection>
  );
}
