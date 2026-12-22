// What the account lists show, for every function that reads or saves an account
export const AD_ACCOUNT_COLUMNS = `id, client_id, client_name, account_name, ad_account_id, currency_code, platform,
  manager_id, last_synced_at`;
export const ORGANIC_ACCOUNT_COLUMNS =
  "id, platform, account_name, account_id, followers, is_active, client_id, last_synced_at";

export const AD_PLATFORMS = ["meta_ads", "google_ads"];
export const ORGANIC_PLATFORMS = ["instagram", "facebook"];

export const ALREADY_CONNECTED = {
  meta_ads: "This ad account is already connected.",
  google_ads: "This Google ad account is already connected.",
  instagram: "This account is already connected.",
  facebook: "This account is already connected.",
};
