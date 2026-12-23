import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";

import { ComboBox } from "@/components/shared/ComboBox";
import { GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";
import { useGrowthSelectedOrganicAccount } from "@/hooks/growth/shared/useGrowthSelectedOrganicAccount";

// Chooses the account of the page, from those on the same platform. SocialMediaControls chooses the platform
export function GrowthOrganicAccountSelect() {
  const { accounts, activeAccount, accountId, setAccountId } = useGrowthSelectedOrganicAccount();
  const [searchParams] = useSearchParams();
  const { platform } = activeAccount;

  const options = useMemo(
    () =>
      accounts
        .filter((account) => account.platform === platform)
        .toSorted((a, b) => a.account_name.localeCompare(b.account_name))
        .map((account) => ({ value: account.id, label: account.account_name })),
    [accounts, platform],
  );

  // The sidebar links have no ?account=. Put the remembered one back, so the address can be shared
  useEffect(() => {
    if (searchParams.get(GROWTH_ORGANIC_ACCOUNT_PARAM) !== accountId) setAccountId(accountId);
  }, [accountId, searchParams, setAccountId]);

  return (
    <div className="min-w-0 flex-1 sm:max-w-72 [&_input]:truncate">
      <ComboBox
        value={accountId}
        onChange={(next) => {
          if (next) setAccountId(next);
        }}
        options={options}
        placeholder="Search accounts"
        listTitle={`${PLATFORM_LABEL[platform]} accounts`}
        noMatchMessage="No account with this name."
        mode="value"
      />
    </div>
  );
}
