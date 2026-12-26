import { useId } from "react";
import { Link } from "react-router";

import { ComboBox } from "@/components/shared/ComboBox";
import { FadeIn } from "@/components/shared/FadeIn";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { Checkbox } from "@/components/ui/checkbox";
import { REPORT_PLATFORM_LABEL, REPORT_PLATFORMS, REPORT_PRESETS } from "@/constants/analytics-reports/client-report/clientReport";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { NO_CLIENT_GROUP } from "@/utils/analytics-reports/client-report/reportClients";

// The three choices of a report: the client, its accounts and the period
export function ReportChoices({ clients, isLoading, client, leftOutIds, periodProps, onClientChange, onLeftOutChange }) {
  const id = useId();
  const { canManageAccounts, connectedAccountsPath } = useGrowthPaths();
  const accounts = client?.accounts ?? [];
  const missing = REPORT_PLATFORMS.filter((platform) => !accounts.some((account) => account.platform === platform));

  const changeAccount = (accountId, isIncluded) =>
    onLeftOutChange(isIncluded ? leftOutIds.filter((one) => one !== accountId) : [...leftOutIds, accountId]);

  return (
    <FadeIn as="section" aria-label="Choices" className="space-y-5 raised-card p-4 sm:p-5">
      <div className="space-y-2">
        <label htmlFor={`${id}-client`} className="text-sm font-semibold">
          Client
        </label>
        <ComboBox
          id={`${id}-client`}
          value={client?.id ?? ""}
          onChange={onClientChange}
          options={clients.map(({ id: value, name, group }) => ({ value, label: name, group }))}
          isLoading={isLoading}
          placeholder="Search clients..."
          listTitle="Choose a client"
          emptyMessage="No clients yet."
          noMatchMessage="No client has this name."
        />
      </div>

      {accounts.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-semibold">What to include</legend>
          <ul className="mt-1 divide-y">
            {accounts.map((account) => (
              <li key={account.id}>
                <label className="flex cursor-pointer items-center gap-3 py-2.5">
                  <Checkbox
                    checked={!leftOutIds.includes(account.id)}
                    onCheckedChange={(isChecked) => changeAccount(account.id, isChecked === true)}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm">{REPORT_PLATFORM_LABEL[account.platform]}</span>
                    <span className="block text-xs break-words text-muted-foreground">{account.account_name}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {client.group !== NO_CLIENT_GROUP && missing.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              Not connected: {missing.map((platform) => REPORT_PLATFORM_LABEL[platform]).join(", ")}.{" "}
              {canManageAccounts ? (
                <Link to={connectedAccountsPath} className="text-primary underline-offset-4 hover:underline">
                  Connect an account
                </Link>
              ) : null}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      <div className="flex flex-col items-start gap-2">
        <span className="text-sm font-semibold">Period</span>
        <PeriodPicker {...periodProps} presets={REPORT_PRESETS} size="default" />
      </div>
    </FadeIn>
  );
}
