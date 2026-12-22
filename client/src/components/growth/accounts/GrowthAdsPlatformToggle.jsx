import { AD_PLATFORM_ICON } from "@/constants/growth/accounts/accountsData";
import { AD_PLATFORM_ORDER } from "@/constants/growth/reports/customReport";
import { adAccountKindLabel, isAdAccountKindReady } from "@/utils/growth/shared/platformConfig";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

/** Meta / Google switch in the connect-ad-account dialog; platforms not built yet are disabled. */
export function GrowthAdsPlatformToggle({ value, onChange }) {
  const items = AD_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    label: adAccountKindLabel(platform),
    icon: AD_PLATFORM_ICON[platform],
    disabled: !isAdAccountKindReady(platform),
  }));

  return <SegmentedControl label="Ads platform" items={items} value={value} onChange={onChange} size="sm" />;
}
