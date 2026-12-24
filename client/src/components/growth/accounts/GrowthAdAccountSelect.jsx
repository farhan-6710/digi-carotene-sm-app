import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { ComboBox } from "@/components/shared/ComboBox";
import { AD_PLATFORM_ORDER, PLATFORM_LABEL, PLATFORM_TEXT_CLASS } from "@/constants/growth/shared/growthPlatforms";

// Chooses the ad account of the page. The choice is in the address, so a link shows the same account
export function GrowthAdAccountSelect() {
  const {
    accounts,
    accountId,
    setAccountId,
    isLoading,
  } = useGrowthSelectedAdAccount();
  const [searchParams] = useSearchParams();

  const options = useMemo(() => {
    const sorted = [...accounts].sort((a, b) => {
      const platformDiff =
        AD_PLATFORM_ORDER.indexOf(a.platform) -
        AD_PLATFORM_ORDER.indexOf(b.platform);
      if (platformDiff !== 0) return platformDiff;
      return a.account_name.localeCompare(b.account_name);
    });

    return sorted.map((account) => {
      const platformName = PLATFORM_LABEL[account.platform];
      return {
        value: account.id,
        label: [account.account_name, account.client_name].filter(Boolean).join(" · "),
        group: platformName,
        badge: (
          <span className={PLATFORM_TEXT_CLASS[account.platform]}>
            {platformName}
          </span>
        ),
      };
    });
  }, [accounts]);

  useEffect(() => {
    if (!accountId) return;
    if (searchParams.get(GROWTH_AD_ACCOUNT_PARAM) === accountId) return;
    setAccountId(accountId);
  }, [accountId, searchParams, setAccountId]);

  return (
    <div className="min-w-0 flex-1 sm:w-80 sm:flex-none">
      <ComboBox
        value={accountId}
        onChange={(next) => {
          if (next) setAccountId(next);
        }}
        options={options}
        isLoading={isLoading}
        placeholder="Search ad accounts..."
        listTitle="Ad accounts"
        emptyMessage="No ad accounts connected yet."
        noMatchMessage="No matching ad accounts found."
        mode="value"
        disabled={options.length === 0 && !isLoading}
      />
    </div>
  );
}
