export function normalizeClientId(clientId) {
  const trimmed = clientId.trim();
  return trimmed === "" ? null : trimmed;
}

export function normalizeMetaAdAccountId(adAccountId) {
  const trimmed = adAccountId.trim();
  return trimmed.startsWith("act_") ? trimmed : `act_${trimmed}`;
}

export function isDuplicateAccountError(message) {
  return (
    message.includes("growth_organic_accounts_platform_account_id_key") ||
    message.includes("growth_ad_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ad_accounts_ad_account_id_key") ||
    message.includes("growth_ads_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ads_accounts_ad_account_id_key") ||
    message.includes("duplicate key")
  );
}
