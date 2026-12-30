import { Link } from "react-router";

import { Checkbox } from "@/components/ui/checkbox";
import { REPORT_PLATFORM_LABEL, REPORT_PLATFORMS } from "@/constants/analytics-reports/client-report/clientReport";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { NO_CLIENT_GROUP } from "@/utils/analytics-reports/client-report/reportClients";

// The accounts of the chosen client, each with a tick to put it in the report, and which platforms are not connected
export function ReportAccounts({ client, leftOutIds, onLeftOutChange }) {
  const { canManageAccounts, connectedAccountsPath } = useResultsPaths();
  const { accounts } = client;
  const missing = REPORT_PLATFORMS.filter((platform) => !accounts.some((account) => account.platform === platform));

  const changeAccount = (accountId, isIncluded) =>
    onLeftOutChange(isIncluded ? leftOutIds.filter((one) => one !== accountId) : [...leftOutIds, accountId]);

  return (
    <fieldset>
      <legend className="text-sm font-semibold">Accounts</legend>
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
  );
}
