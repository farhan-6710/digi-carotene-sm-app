import { AD_PLATFORM_ICON } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import { AD_PLATFORM_ORDER } from "@/features/growth-and-analytics/constants/reports/customReport";
import type { GrowthAdsPlatformToggleProps } from "@/features/growth-and-analytics/types/accountComponents";
import { adAccountKindLabel, isAdAccountKindReady } from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Meta / Google switch in the connect-ad-account dialog; platforms not built yet are disabled. */
export function GrowthAdsPlatformToggle({ value, onChange }: GrowthAdsPlatformToggleProps) {
  const items = AD_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    label: adAccountKindLabel(platform),
    icon: AD_PLATFORM_ICON[platform],
    disabled: !isAdAccountKindReady(platform),
  }));

  return <SegmentedControl label="Ads platform" items={items} value={value} onChange={onChange} size="sm" />;
}
