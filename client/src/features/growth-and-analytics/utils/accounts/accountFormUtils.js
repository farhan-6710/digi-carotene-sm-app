/** Edit form for a saved organic account. */
export function toOrganicAccountForm(account) {
  return {
    platform: account.platform,
    accountName: account.accountName,
    accountId: account.accountId,
    clientId: account.clientId ?? "",
    clientName: "",
  };
}

/** Edit form for a saved ad account. */
export function toAdAccountForm(account) {
  return {
    platform: account.platform,
    clientId: account.clientId ?? "",
    clientName: account.clientName,
    accountName: account.accountName,
    adAccountId: account.adAccountId,
    currencyCode: account.currencyCode,
    managerId: account.managerId,
  };
}

/** Instagram backfills on connect; an edit only saves (Refetch syncs). */
export function organicSaveWillBackfill(form, editId) {
  return form.platform === "instagram" && !editId;
}

export function canSaveOrganicAccount(values) {
  return (
    values.clientId.trim() !== "" &&
    values.accountName.trim() !== "" &&
    values.accountId.trim() !== ""
  );
}

/** Every ad account needs a client, name and id; Google also needs the manager id. */
export function canSaveAdAccount(values) {
  const hasBasics =
    values.clientId.trim() !== "" &&
    values.accountName.trim() !== "" &&
    values.adAccountId.trim() !== "";
  return values.platform === "google_ads" ? hasBasics && values.managerId.trim() !== "" : hasBasics;
}
