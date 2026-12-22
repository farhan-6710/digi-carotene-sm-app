// The edit form of a saved Instagram or Facebook account
export function toOrganicAccountForm(account) {
  return {
    platform: account.platform,
    account_name: account.account_name,
    account_id: account.account_id,
    client_id: account.client_id ?? "",
  };
}

// The edit form of a saved ad account. Only Google accounts have a manager
export function toAdAccountForm(account) {
  return {
    platform: account.platform,
    client_id: account.client_id ?? "",
    client_name: account.client_name,
    account_name: account.account_name,
    ad_account_id: account.ad_account_id,
    currency_code: account.currency_code,
    manager_id: account.manager_id ?? "",
  };
}

// Connecting an Instagram account loads its last 90 days. An edit only saves (Refetch loads the numbers)
export function organicSaveWillBackfill(form, editId) {
  return form.platform === "instagram" && !editId;
}

const areFilled = (values) => values.every((value) => value.trim() !== "");

export function canSaveOrganicAccount(form) {
  return areFilled([form.client_id, form.account_name, form.account_id]);
}

// Every ad account needs a client, name and id. Google also needs the manager id
export function canSaveAdAccount(form) {
  const required = [form.client_id, form.account_name, form.ad_account_id];
  return areFilled(form.platform === "google_ads" ? [...required, form.manager_id] : required);
}
