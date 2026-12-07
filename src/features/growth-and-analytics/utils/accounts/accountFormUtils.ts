import type {
  AdAccount,
  AdAccountForm,
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";

/** Edit form for a saved organic account; the token is never prefilled. */
export function toOrganicAccountForm(account: OrganicAccount): OrganicAccountForm {
  return {
    platform: account.platform,
    accountName: account.accountName,
    accountId: account.accountId,
    accessToken: "",
    clientId: account.clientId ?? "",
    clientName: "",
  };
}

/** Edit form for a saved ad account; secrets are never prefilled. */
export function toAdAccountForm(account: AdAccount): AdAccountForm {
  return {
    platform: account.platform,
    clientId: account.clientId ?? "",
    clientName: account.clientName,
    accountName: account.accountName,
    adAccountId: account.adAccountId,
    accessToken: "",
    currencyCode: account.currencyCode,
    managerId: account.managerId,
    developerToken: "",
    oauthClientId: "",
    oauthClientSecret: "",
    oauthRefreshToken: "",
  };
}

/** Instagram backfills on connect, or on edit when a new token is given. */
export function organicSaveWillBackfill(form: OrganicAccountForm, editId: string | null): boolean {
  return form.platform === "instagram" && (!editId || Boolean(form.accessToken.trim()));
}

/** New credentials: a Google refresh token or a Meta access token. */
export function adSaveRefreshesCreds(form: AdAccountForm): boolean {
  return form.platform === "google_ads"
    ? Boolean(form.oauthRefreshToken.trim())
    : Boolean(form.accessToken.trim());
}

export function canSaveOrganicAccount(values: OrganicAccountForm): boolean {
  return (
    values.clientId.trim() !== "" &&
    values.accountName.trim() !== "" &&
    values.accountId.trim() !== ""
  );
}

/** Meta needs a token on connect; Google needs a manager id, and all four API secrets on connect. */
export function canSaveAdAccount(values: AdAccountForm, isEditing: boolean): boolean {
  const canSaveMeta =
    values.clientId.trim() !== "" &&
    values.accountName.trim() !== "" &&
    values.adAccountId.trim() !== "" &&
    (isEditing || values.accessToken.trim() !== "");

  const canSaveGoogle =
    values.clientId.trim() !== "" &&
    values.accountName.trim() !== "" &&
    values.adAccountId.trim() !== "" &&
    values.managerId.trim() !== "" &&
    (isEditing ||
      (values.developerToken.trim() !== "" &&
        values.oauthClientId.trim() !== "" &&
        values.oauthClientSecret.trim() !== "" &&
        values.oauthRefreshToken.trim() !== ""));

  return values.platform === "google_ads" ? canSaveGoogle : canSaveMeta;
}
