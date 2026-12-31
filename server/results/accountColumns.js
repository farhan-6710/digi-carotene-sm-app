// What the account lists show, for every function that reads or saves an account
export const AD_ACCOUNT_COLUMNS = `id, client_id, client:dc_clients ( client_name ), account_name, ad_account_id,
  currency_code, platform, manager_id, last_synced_at`;
export const ORGANIC_ACCOUNT_COLUMNS =
  "id, platform, account_name, account_id, followers, client_id, last_synced_at";

// What the client portal shows of an account
export const AD_ACCOUNT_PORTAL_FIELDS = [
  "id", "client_name", "account_name", "currency_code", "platform", "last_synced_at",
];
export const ORGANIC_ACCOUNT_PORTAL_FIELDS = [
  "id", "platform", "account_name", "followers", "client_id", "last_synced_at",
];

// An ad account as the app shows it, with the name of its client. The name is empty without a client,
// or when the user may not see that client
export const toAdAccount = ({ client, ...account }) => ({ ...account, client_name: client?.client_name ?? "" });

export const AD_PLATFORMS = ["meta_ads", "google_ads"];
export const ORGANIC_PLATFORMS = ["instagram", "facebook"];

export const ALREADY_CONNECTED = {
  meta_ads: "This ad account is already connected.",
  google_ads: "This Google ad account is already connected.",
  instagram: "This account is already connected.",
  facebook: "This account is already connected.",
};
