import { BRAND_NAME } from "../lib/brand";
import { ADS_VERSION, getFromMeta, getPageKey, INSTAGRAM_VERSION, PAGES_VERSION } from "./callMeta";
import { searchGoogle, signInToGoogle } from "./callGoogle";
import { providerError } from "../lib/providerError";

// Reads an account at Meta or Google before we connect it. This also shows that our key may use it

const CUSTOMER_QUERY =
  "SELECT customer.id, customer.descriptive_name, customer.currency_code FROM customer LIMIT 1";

// The name and currency of a Meta ad account
export async function readMetaAdAccount(adAccountId, signal) {
  const fields = "name,currency,account_status";
  const { name, currency } = await getFromMeta(ADS_VERSION, adAccountId, { fields }, { signal });
  return { ad_account_id: adAccountId, name, currency };
}

// The id, name and currency of a Google ad account
export async function readGoogleAdAccount({ customerId, managerId }, signal) {
  const token = await signInToGoogle(signal);
  const [row] = await searchGoogle({ token, customerId, managerId, signal }, CUSTOMER_QUERY);
  const customer = row?.customer;
  if (!customer?.id) {
    throw providerError(
      `Google Ads returned no customer. Confirm the account is linked under ${BRAND_NAME}’s manager account.`,
    );
  }
  return {
    ad_account_id: String(customer.id),
    name: customer.descriptiveName?.trim(),
    currency: customer.currencyCode?.trim(),
  };
}

// The name, followers and picture of an Instagram account or a Facebook Page
export async function readOrganicAccount(platform, accountId, signal) {
  if (platform === "instagram") {
    const fields = "username,name,followers_count,profile_picture_url";
    const answer = await getFromMeta(INSTAGRAM_VERSION, accountId, { fields }, { signal });
    return {
      name: answer.name ?? answer.username,
      followers: answer.followers_count ?? 0,
      profile_picture: answer.profile_picture_url ?? null,
    };
  }

  const key = await getPageKey(accountId, signal);
  const fields = "name,fan_count,followers_count";
  const answer = await getFromMeta(PAGES_VERSION, accountId, { fields }, { key, signal });
  return { name: answer.name, followers: answer.followers_count ?? answer.fan_count ?? 0, profile_picture: null };
}
