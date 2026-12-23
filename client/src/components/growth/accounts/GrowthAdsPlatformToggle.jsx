import { AD_PLATFORM_ICON } from "@/constants/growth/accounts/accounts";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { AD_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";

// The Meta / Google switch when an ad account is connected
export function GrowthAdsPlatformToggle({ value, onChange }) {
  const items = AD_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    label: PLATFORM_LABEL[platform],
    icon: AD_PLATFORM_ICON[platform],
  }));

  return <SegmentedControl label="Ads platform" items={items} value={value} onChange={onChange} size="sm" />;
}
