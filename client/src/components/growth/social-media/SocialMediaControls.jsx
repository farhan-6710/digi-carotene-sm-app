import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { ORGANIC_PLATFORM_ICON } from "@/constants/growth/accounts/accounts";
import { ORGANIC_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";
import { useGrowthSelectedOrganicAccount } from "@/hooks/growth/shared/useGrowthSelectedOrganicAccount";
import { findAccountOnPlatform } from "@/utils/growth/accounts/organicAccountSelection";

// What the social media pages show: Instagram or Facebook, the account and the period. On a phone and a tablet the account has
// its own row below, so its name is not cut.
// Another platform opens the account of the same client there
export function SocialMediaControls({ periodProps }) {
  const { accounts, activeAccount, setAccountId } = useGrowthSelectedOrganicAccount();

  const platforms = ORGANIC_PLATFORM_ORDER.map((platform) => ({
    id: platform,
    // On a phone only the icon, so the row fits
    label: <span className="sr-only sm:not-sr-only">{PLATFORM_LABEL[platform]}</span>,
    icon: ORGANIC_PLATFORM_ICON[platform],
    disabled: !accounts.some((account) => account.platform === platform),
  }));

  return (
    <div className="flex items-center gap-2 max-lg:flex-wrap">
      <div className="shrink-0 max-lg:[&_button]:px-2.5">
        <ViewSwitch
          label="Platform"
          items={platforms}
          value={activeAccount.platform}
          onChange={(platform) => setAccountId(findAccountOnPlatform(accounts, activeAccount, platform).id)}
        />
      </div>
      <div className="flex min-w-0 max-lg:order-last max-lg:w-full lg:flex-1">
        <GrowthOrganicAccountSelect />
      </div>
      <div className="flex min-w-0 max-lg:flex-1 lg:ml-auto lg:shrink-0 max-lg:[&>button]:min-w-0 max-lg:[&>button]:flex-1 max-lg:[&>button]:justify-start max-lg:[&>button>svg:last-child]:ml-auto">
        <PeriodPicker {...periodProps} size="default" />
      </div>
    </div>
  );
}
