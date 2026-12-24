import { REPORT_PLATFORMS } from "@/constants/analytics-reports/client-report/clientReport";

// The group of accounts that belong to no client
export const NO_CLIENT_GROUP = "Accounts without a client";

const byName = (a, b) => a.name.localeCompare(b.name);

function sortAccounts(accounts) {
  const place = (account) => REPORT_PLATFORMS.indexOf(account.platform);
  return [...accounts].sort((a, b) => place(a) - place(b) || a.account_name.localeCompare(b.account_name));
}

// Whom a report can be about: { id, name, email, accounts, group }, those with accounts first.
// An account without a client stands for itself. Someone may see an account but not its client: then the name comes
// from the account
export function buildReportClients(clients, accounts) {
  const knownIds = new Set(clients.map((client) => client.id));
  const hiddenIds = [...new Set(accounts.map((account) => account.client_id))].filter((id) => id && !knownIds.has(id));
  const accountsOf = (id) => sortAccounts(accounts.filter((account) => account.client_id === id));

  const known = clients.map(({ id, client_name, email }) => ({ id, name: client_name, email, accounts: accountsOf(id) }));
  const hidden = hiddenIds.map((id) => {
    const own = accountsOf(id);
    const name = own.find((account) => account.client_name)?.client_name ?? own[0].account_name;
    return { id, name, email: null, accounts: own };
  });
  const alone = accounts
    .filter((account) => !account.client_id)
    .map((account) => ({ id: account.id, name: account.account_name, email: null, accounts: [account] }));

  const inGroup = (list, group) => [...list].sort(byName).map((one) => ({ ...one, group }));
  return [
    ...inGroup([...known.filter((one) => one.accounts.length > 0), ...hidden], "With connected accounts"),
    ...inGroup(alone, NO_CLIENT_GROUP),
    ...inGroup(known.filter((one) => one.accounts.length === 0), "No connected account"),
  ];
}
