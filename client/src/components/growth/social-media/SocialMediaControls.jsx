import { GrowthOrganicAccountSelect } from "@/components/growth/accounts/GrowthOrganicAccountSelect";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { ORGANIC_PLATFORM_ICON } from "@/constants/growth/accounts/accounts";
import { ORGANIC_PLATFORM_ORDER, PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";
import { useGrowthSelectedOrganicAccount } from "@/hooks/growth/shared/useGrowthSelectedOrganicAccount";
import { findAccountOnPlatform } from "@/utils/growth/accounts/organicAccountSelection";

// What the social media pages show, in one row: Instagram or Facebook, the account and the period.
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
    <div className="flex items-center gap-2">
      <div className="shrink-0 max-sm:[&_button]:px-2.5">
        <ViewSwitch
          label="Platform"
          items={platforms}
          value={activeAccount.platform}
          onChange={(platform) => setAccountId(findAccountOnPlatform(accounts, activeAccount, platform).id)}
        />
      </div>
      <GrowthOrganicAccountSelect />
      {/* On a phone without its calendar icon, so the name of the account has space */}
      <div className="flex max-w-[34%] shrink-0 sm:ml-auto sm:max-w-none [&>button]:min-w-0 [&>button]:shrink max-sm:[&>button]:gap-1 max-sm:[&>button]:px-2.5 max-sm:[&>button>svg:first-child]:hidden">
        <PeriodPicker {...periodProps} size="default" />
      </div>
    </div>
  );
}
