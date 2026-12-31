import { OLD_NUMBERS_DAYS } from "@/constants/results/accounts/accounts";
import { DAY_MS } from "@/constants/shared/time";
import { formatCompact } from "@/utils/results/shared/formatters";
import { formatSyncAge } from "@/utils/results/shared/syncAge";

// An account with an own name and id, the same for social media and ads. kind: "social" or "ads".
// clientNames: a Map from the id of a client to its name. Someone who may not open that client has no name for it
export function toAccountRows({ social, ads, clientNames }) {
  const toRow = (kind, account, externalId, savedName) => ({
    kind,
    account,
    id: `${kind}-${account.id}`,
    name: account.account_name || "Without a name",
    externalId,
    platform: account.platform,
    clientName: account.client_id ? clientNames.get(account.client_id) || savedName || "Name not visible to you" : null,
  });

  // By client, so the accounts of one client stand together. Those without a client come first
  return [
    ...social.map((account) => toRow("social", account, account.account_id)),
    ...ads.map((account) => toRow("ads", account, account.ad_account_id, account.client_name)),
  ].toSorted((a, b) => (a.clientName ?? "").localeCompare(b.clientName ?? "") || a.name.localeCompare(b.name));
}

// What is wrong with an account, the most important first, or null: "no-numbers", "no-client" or "old-numbers".
// The numbers of a Facebook Page are never stored, so they are never missing or old
export function getAccountProblem({ platform, client_id, last_synced_at }) {
  const isStored = platform !== "facebook";
  if (isStored && !last_synced_at) return "no-numbers";
  if (!client_id) return "no-client";
  if (isStored && Date.now() - Date.parse(last_synced_at) > OLD_NUMBERS_DAYS * DAY_MS) return "old-numbers";
  return null;
}

// How new the numbers of an account are, in words
export function getNumbersText({ platform, last_synced_at }) {
  if (platform === "facebook") return "Always up to date";
  return last_synced_at ? `Updated ${formatSyncAge(last_synced_at)}` : "Not loaded yet";
}

// What else to know about an account: its followers, or the currency of the ads. Null when unknown
export function getAccountDetail({ followers, currency_code }) {
  return followers > 0 ? `${formatCompact(followers)} followers` : (currency_code ?? null);
}

// The accounts that a card above the list stands for. show: "all", "social", "ads" or "problems"
export function filterAccountRows(rows, show) {
  if (show === "all") return rows;
  if (show === "problems") return rows.filter((row) => getAccountProblem(row.account));
  return rows.filter((row) => row.kind === show);
}

const toDigits = (id) => id.replace(/\D/g, "");

// Whether an account with this id is in the list. The server writes some ids a little differently, such as act_123 for 123
export function isAccountInList(accounts, externalId) {
  return accounts.some((account) => toDigits(account.ad_account_id ?? account.account_id) === toDigits(externalId));
}
