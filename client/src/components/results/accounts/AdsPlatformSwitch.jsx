import { AD_PLATFORM_ICON } from "@/constants/results/accounts/accounts";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { AD_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/results/shared/platforms";

// The Meta / Google switch when an ad account is connected
export function AdsPlatformSwitch({ value, onChange }) {
  const items = AD_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    label: PLATFORM_LABEL[platform],
    icon: AD_PLATFORM_ICON[platform],
  }));

  return <ViewSwitch label="Ads platform" items={items} value={value} onChange={onChange} />;
}
