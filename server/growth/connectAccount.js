import { cleanText } from "../lib/cleanText";
import { getClientName } from "../lib/getClientName";
import { toErrorAnswer } from "../lib/handleErrors";
import { providerError } from "../lib/providerError";
import { AD_ACCOUNT_COLUMNS, AD_PLATFORMS, ALREADY_CONNECTED, ORGANIC_ACCOUNT_COLUMNS } from "./accountColumns";
import { getGoogleIds } from "./accountIds";
import { readGoogleAdAccount, readMetaAdAccount, readOrganicAccount } from "./readAccount";
import { syncAccount } from "./syncAccount";

const DEFAULT_CURRENCY = "INR";

// The account with this Meta or Google id when it is connected already
export async function findConnected(supabase, platform, externalId) {
  const isAd = AD_PLATFORMS.includes(platform);
  const { data } = await supabase
    .from(isAd ? "growth_ad_accounts" : "growth_organic_accounts")
    .select("account_name")
    .eq("platform", platform)
    .eq(isAd ? "ad_account_id" : "account_id", externalId)
    .maybeSingle()
    .throwOnError();
  return data;
}

async function saveAccount(supabase, table, columns, values) {
  const { data, error } = await supabase.from(table).insert(values).select(columns).single();
  if (error?.code === "23505") throw providerError(ALREADY_CONNECTED[values.platform]);
  if (error) throw error;
  return data;
}

// Loads the numbers of an account that was just saved. When that fails the account stays, so the message says so
async function loadNumbers(supabase, table, account, steps) {
  try {
    await syncAccount(supabase, table, account, steps);
  } catch (error) {
    if (error.name === "AbortError") throw error;
    const [, text] = toErrorAnswer(error);
    throw providerError(`${text} The account is saved. Use "Update numbers" on its page to load them.`);
  }
}

// Saves an ad account with the name and currency from the form, or else from Meta or Google, and loads its numbers
export async function connectAd(supabase, form, steps) {
  const { platform, client_id } = form;
  const isGoogle = platform === "google_ads";
  const ids = isGoogle ? getGoogleIds(form) : null;
  const found = isGoogle
    ? await readGoogleAdAccount(ids, steps.signal)
    : await readMetaAdAccount(form.ad_account_id, steps.signal);
  const client_name = await getClientName(supabase, client_id);

  steps.signal.throwIfAborted();
  const account = await saveAccount(supabase, "growth_ad_accounts", AD_ACCOUNT_COLUMNS, {
    platform,
    client_id: client_id || null,
    client_name,
    account_name: cleanText(form.account_name) ?? found.name ?? "",
    ad_account_id: found.ad_account_id,
    currency_code: cleanText(form.currency_code) ?? (found.currency || DEFAULT_CURRENCY),
    ...(isGoogle && { manager_id: ids.managerId }),
  });
  await loadNumbers(supabase, "growth_ad_accounts", account, steps);
  return account;
}

// Saves an Instagram account and loads its numbers, or saves a Facebook Page, whose numbers are never stored
export async function connectOrganic(supabase, form, steps) {
  const { platform, account_id, client_id } = form;
  const found = await readOrganicAccount(platform, account_id, steps.signal);

  steps.signal.throwIfAborted();
  const account = await saveAccount(supabase, "growth_organic_accounts", ORGANIC_ACCOUNT_COLUMNS, {
    platform,
    account_id,
    account_name: cleanText(form.account_name) ?? found.name ?? "",
    followers: found.followers,
    profile_picture: found.profile_picture,
    is_active: true,
    client_id: client_id || null,
  });
  if (platform === "instagram") await loadNumbers(supabase, "growth_organic_accounts", account, steps);
  return account;
}
