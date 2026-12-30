import { ADS_VERSION, getFromMeta, getPageKey, INSTAGRAM_VERSION, PAGES_VERSION } from "./callMeta";
import { searchGoogle, signInToGoogle } from "./callGoogle";
import { providerError } from "../lib/providerError";

// Reads an account at Meta or Google before we connect it. This also shows that the `key` of the organisation may use it

const CUSTOMER_QUERY =
  "SELECT customer.id, customer.descriptive_name, customer.currency_code FROM customer LIMIT 1";

// The name and currency of a Meta ad account
export async function readMetaAdAccount(adAccountId, { key, signal }) {
  const fields = "name,currency,account_status";
  const { name, currency } = await getFromMeta(ADS_VERSION, adAccountId, { fields }, { key, signal });
  return { ad_account_id: adAccountId, name, currency };
}

// The id, name and currency of a Google ad account
export async function readGoogleAdAccount({ customerId, managerId }, { key, signal }) {
  const token = await signInToGoogle(key, signal);
  const [row] = await searchGoogle({ token, customerId, managerId, signal }, CUSTOMER_QUERY);
  const customer = row?.customer;
  if (!customer?.id) {
    throw providerError(
      "Google Ads returned no customer. Confirm the account is linked under your agency’s manager account.",
    );
  }
  return {
    ad_account_id: String(customer.id),
    name: customer.descriptiveName?.trim(),
    currency: customer.currencyCode?.trim(),
  };
}

// The name and followers of an Instagram account or a Facebook Page
export async function readOrganicAccount(platform, accountId, { key, signal }) {
  if (platform === "instagram") {
    const fields = "username,name,followers_count";
    const answer = await getFromMeta(INSTAGRAM_VERSION, accountId, { fields }, { key, signal });
    return { name: answer.name ?? answer.username, followers: answer.followers_count ?? 0 };
  }

  const pageKey = await getPageKey(accountId, { key, signal });
  const fields = "name,fan_count,followers_count";
  const answer = await getFromMeta(PAGES_VERSION, accountId, { fields }, { key: pageKey, signal });
  return { name: answer.name, followers: answer.followers_count ?? answer.fan_count ?? 0 };
}
