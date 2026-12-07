import type { BackfillProgressOptions } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import {
  rerunAdBackfillForAccount,
  runAdBackfill,
} from "@/services/growth/adBackfillService";
import { fetchClientById } from "@/services/clients/clientsService";
import { DB } from "@/services/db";
import {
  fetchGoogleAdsCustomerInfo,
  normalizeGoogleCustomerId,
} from "@/services/growth/googleAdsService";
import { triggerGoogleAdAccountBackfill } from "@/services/growth/googleAdBackfillService";
import {
  rerunInstagramBackfillForOrganicAccount,
  runInstagramBackfill,
} from "@/services/growth/instagramBackfillService";
import {
  createInstagramProfile,
  fetchInstagramProfileByOrganicAccountId,
} from "@/services/growth/instagramProfilesService";
import { BRAND } from "@/shared/constants/brand";
import {
  clearAdCachedMetrics,
  clearOrganicCachedMetrics,
} from "@/services/growth/growthMetaSyncService";
import {
  fetchMetaAdInfo,
  fetchMetaOrganicInfo,
  fetchFacebookPageAccessToken,
} from "@/services/growth/metaService";
import { supabase } from "@/services/supabaseClient";
import type {
  AdAccount,
  AdAccountForm,
  AdAccountKind,
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/types";

type OrganicRow = {
  id: string;
  platform: OrganicAccount["platform"];
  account_name: string;
  account_id: string;
  followers: number;
  is_active: boolean;
  client_id: string | null;
  last_synced_at?: string | null;
};

type AdRow = {
  id: string;
  client_id: string | null;
  client_name: string;
  account_name: string;
  ad_account_id: string;
  currency_code: string;
  platform?: AdAccountKind | null;
  manager_id?: string | null;
  last_synced_at?: string | null;
};

function mapOrganic(row: OrganicRow): OrganicAccount {
  return {
    id: row.id,
    platform: row.platform,
    accountName: row.account_name,
    accountId: row.account_id,
    followers: row.followers,
    isActive: row.is_active,
    clientId: row.client_id,
    lastSyncedAt: row.last_synced_at ?? null,
  };
}

function mapAd(row: AdRow): AdAccount {
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: row.client_name,
    accountName: row.account_name,
    adAccountId: row.ad_account_id,
    currencyCode: row.currency_code || "INR",
    platform: row.platform === "google_ads" ? "google_ads" : "meta_ads",
    managerId: row.manager_id?.trim() || "",
    lastSyncedAt: row.last_synced_at ?? null,
  };
}

// Resolves the display name for a linked client. Ad accounts keep a client_name
// column for display, so we look it up from the selected client id.
async function resolveClientName(clientId: string): Promise<string> {
  const client = await fetchClientById(clientId);
  return client?.client_name ?? "";
}

function normalizeClientId(clientId: string): string | null {
  const trimmed = clientId.trim();
  return trimmed === "" ? null : trimmed;
}

function normalizeMetaAdAccountId(adAccountId: string): string {
  const trimmed = adAccountId.trim();
  return trimmed.startsWith("act_") ? trimmed : `act_${trimmed}`;
}

function isDuplicateAccountError(message: string): boolean {
  return (
    message.includes("growth_organic_accounts_platform_account_id_key") ||
    message.includes("growth_ad_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ad_accounts_ad_account_id_key") ||
    message.includes("growth_ads_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ads_accounts_ad_account_id_key") ||
    message.includes("duplicate key")
  );
}

async function findOrganicByMetaId(
  platform: OrganicAccount["platform"],
  metaAccountId: string,
): Promise<OrganicAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("account_id", metaAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapOrganic(data as OrganicRow) : null;
}

async function findAdByExternalId(
  platform: AdAccountKind,
  externalAdAccountId: string,
): Promise<AdAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .eq("platform", platform)
    .eq("ad_account_id", externalAdAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAd(data as AdRow) : null;
}

export async function fetchOrganicAccounts(): Promise<OrganicAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as OrganicRow[]).map(mapOrganic);
}

export async function fetchOrganicAccountById(
  accountId: string,
): Promise<OrganicAccount | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("id", accountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapOrganic(data as OrganicRow) : null;
}

export async function fetchAdAccounts(): Promise<AdAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdRow[]).map(mapAd);
}

// Client portal: only the organic accounts linked to this client.
export async function fetchOrganicAccountsByClientId(
  clientId: string,
): Promise<OrganicAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as OrganicRow[]).map(mapOrganic);
}

// Client portal: only the ad accounts linked to this client.
export async function fetchAdAccountsByClientId(
  clientId: string,
): Promise<AdAccount[]> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .eq("client_id", clientId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdRow[]).map(mapAd);
}

export async function fetchAdAccountAccessToken(
  accountId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .select("access_token")
    .eq("id", accountId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  const token = (
    data as { access_token?: string } | null
  )?.access_token?.trim();
  if (!token) {
    throw new Error(
      "No Meta access token stored for this ad account. Open Manage Accounts and refresh the token.",
    );
  }

  return token;
}

export async function fetchOrganicAccessToken(
  accountId: string,
): Promise<string> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .select("access_token")
    .eq("id", accountId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  const token = (
    data as { access_token?: string } | null
  )?.access_token?.trim();
  if (!token) {
    throw new Error(
      "No Meta access token stored for this account. Open Manage Accounts and refresh the token.",
    );
  }

  return token;
}

export async function connectOrganicAccount(
  form: OrganicAccountForm,
  options?: BackfillProgressOptions,
): Promise<OrganicAccount> {
  const token = form.accessToken.trim();
  if (!token) {
    throw new Error(
      `Paste ${BRAND.name}’s long-lived access token so we can fetch data from Meta.`,
    );
  }

  const metaAccountId = form.accountId.trim();
  const existing = await findOrganicByMetaId(form.platform, metaAccountId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh the token.`,
    );
  }

  // Facebook Page Insights need a Page token; exchange system-user tokens on connect.
  const storedToken =
    form.platform === "facebook"
      ? await fetchFacebookPageAccessToken(metaAccountId, token)
      : token;

  const info = await fetchMetaOrganicInfo(
    form.platform,
    metaAccountId,
    storedToken,
  );

  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .insert({
      platform: form.platform,
      account_name: form.accountName.trim() || info.accountName,
      account_id: metaAccountId,
      access_token: storedToken,
      followers: info.followers,
      profile_picture: info.profilePicture,
      is_active: true,
      client_id: normalizeClientId(form.clientId),
    })
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This account is already connected.");
    }
    throw new Error(error.message);
  }

  const account = mapOrganic(data as OrganicRow);

  if (form.platform === "instagram") {
    const profile = await createInstagramProfile({
      instagramId: metaAccountId,
      username: account.accountName,
      accessToken: token,
      followersCount: account.followers,
      organicAccountId: account.id,
    });
    await runInstagramBackfill(
      profile.id,
      metaAccountId,
      token,
      account.id,
      options,
    );
  }

  return account;
}

export async function updateOrganicAccount(
  id: string,
  form: OrganicAccountForm,
  options?: BackfillProgressOptions,
): Promise<OrganicAccount> {
  const token = form.accessToken.trim();
  const metaAccountId = form.accountId.trim();
  const columns: Record<string, unknown> = {
    platform: form.platform,
    account_name: form.accountName.trim(),
    account_id: metaAccountId,
    client_id: normalizeClientId(form.clientId),
  };

  if (token) {
    const storedToken =
      form.platform === "facebook"
        ? await fetchFacebookPageAccessToken(metaAccountId, token)
        : token;
    const info = await fetchMetaOrganicInfo(
      form.platform,
      metaAccountId,
      storedToken,
    );
    columns.access_token = storedToken;
    columns.followers = info.followers;
    columns.profile_picture = info.profilePicture;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_ORGANIC_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapOrganic(data as OrganicRow);

  if (form.platform === "instagram" && token) {
    const existingProfile = await fetchInstagramProfileByOrganicAccountId(id);
    if (existingProfile) {
      await clearOrganicCachedMetrics(id);
      await rerunInstagramBackfillForOrganicAccount(id, token, options);
    }
  }

  return account;
}

export async function deleteOrganicAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_ORGANIC_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function connectAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  if (form.platform === "google_ads") {
    return connectGoogleAdAccount(form, options);
  }
  return connectMetaAdAccount(form, options);
}

async function connectMetaAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const token = form.accessToken.trim();
  if (!token) {
    throw new Error(
      "Paste the access token so we can fetch the ad account from Meta.",
    );
  }

  const metaAdAccountId = normalizeMetaAdAccountId(form.adAccountId);
  const existing = await findAdByExternalId("meta_ads", metaAdAccountId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh the token.`,
    );
  }

  const info = await fetchMetaAdInfo(metaAdAccountId, token);
  const currencyCode = form.currencyCode.trim() || info.currency || "INR";
  const clientId = normalizeClientId(form.clientId);
  const clientName = clientId ? await resolveClientName(clientId) : "";

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .insert({
      platform: "meta_ads",
      client_id: clientId,
      client_name: clientName,
      account_name: form.accountName.trim() || info.accountName,
      ad_account_id: metaAdAccountId,
      access_token: token,
      currency_code: currencyCode,
    })
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This ad account is already connected.");
    }
    throw new Error(error.message);
  }

  const account = mapAd(data as AdRow);
  await runAdBackfill(account.id, metaAdAccountId, token, options);

  return account;
}

async function connectGoogleAdAccount(
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const customerId = normalizeGoogleCustomerId(form.adAccountId);
  const managerId = normalizeGoogleCustomerId(form.managerId);
  const developerToken = form.developerToken.trim();
  const oauthClientId = form.oauthClientId.trim();
  const oauthClientSecret = form.oauthClientSecret.trim();
  const oauthRefreshToken = form.oauthRefreshToken.trim();

  if (!oauthClientId || !oauthClientSecret || !oauthRefreshToken) {
    throw new Error(
      "Paste OAuth client ID, client secret, and refresh token so we can reach Google Ads.",
    );
  }

  const existing = await findAdByExternalId("google_ads", customerId);
  if (existing) {
    throw new Error(
      `"${existing.accountName}" is already connected. Edit it from the list to refresh credentials.`,
    );
  }

  let info;
  try {
    info = await fetchGoogleAdsCustomerInfo({
      customerId,
      managerId,
      developerToken,
      oauthClientId,
      oauthClientSecret,
      oauthRefreshToken,
    });
  } catch (error) {
    // Google Ads REST may fail CORS in some browsers (unlike Meta Graph).
    // Still save credentials so Manage Accounts works; Refetch retries from TS.
    const message = error instanceof Error ? error.message : "";
    const isNetwork =
      /failed to fetch|networkerror|load failed|cors/i.test(message) ||
      error instanceof TypeError;
    if (!isNetwork) throw error;
    info = {
      customerId,
      accountName: form.accountName.trim(),
      currency: form.currencyCode.trim() || "INR",
    };
  }

  const currencyCode = form.currencyCode.trim() || info.currency || "INR";
  const clientId = normalizeClientId(form.clientId);
  const clientName = clientId ? await resolveClientName(clientId) : "";

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .insert({
      platform: "google_ads",
      client_id: clientId,
      client_name: clientName,
      account_name: form.accountName.trim() || info.accountName,
      ad_account_id: info.customerId || customerId,
      currency_code: currencyCode,
      manager_id: managerId,
      developer_token: developerToken,
      oauth_client_id: oauthClientId,
      oauth_client_secret: oauthClientSecret,
      oauth_refresh_token: oauthRefreshToken,
    })
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) {
    if (isDuplicateAccountError(error.message)) {
      throw new Error("This Google ad account is already connected.");
    }
    throw new Error(error.message);
  }

  const account = mapAd(data as AdRow);
  await triggerGoogleAdAccountBackfill(account.id, undefined, options);
  return account;
}

export async function updateAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  if (form.platform === "google_ads") {
    return updateGoogleAdAccount(id, form, options);
  }
  return updateMetaAdAccount(id, form, options);
}

async function updateMetaAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const token = form.accessToken.trim();
  const metaAdAccountId = normalizeMetaAdAccountId(form.adAccountId);
  const currencyCode = form.currencyCode.trim() || "INR";
  const clientId = normalizeClientId(form.clientId);
  const columns: Record<string, unknown> = {
    platform: "meta_ads",
    client_id: clientId,
    client_name: clientId ? await resolveClientName(clientId) : "",
    account_name: form.accountName.trim(),
    ad_account_id: metaAdAccountId,
    currency_code: currencyCode,
  };

  if (token) {
    columns.access_token = token;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapAd(data as AdRow);
  if (token) {
    await clearAdCachedMetrics(id);
    await rerunAdBackfillForAccount(id, metaAdAccountId, token, options);
  }

  return account;
}

async function updateGoogleAdAccount(
  id: string,
  form: AdAccountForm,
  options?: BackfillProgressOptions,
): Promise<AdAccount> {
  const customerId = normalizeGoogleCustomerId(form.adAccountId);
  const managerId = normalizeGoogleCustomerId(form.managerId);
  const currencyCode = form.currencyCode.trim() || "INR";
  const clientId = normalizeClientId(form.clientId);
  const developerToken = form.developerToken.trim();
  const oauthClientId = form.oauthClientId.trim();
  const oauthClientSecret = form.oauthClientSecret.trim();
  const oauthRefreshToken = form.oauthRefreshToken.trim();

  const columns: Record<string, unknown> = {
    platform: "google_ads",
    client_id: clientId,
    client_name: clientId ? await resolveClientName(clientId) : "",
    account_name: form.accountName.trim(),
    ad_account_id: customerId,
    currency_code: currencyCode,
    manager_id: managerId,
  };

  const refreshingCreds =
    Boolean(developerToken) &&
    Boolean(oauthClientId) &&
    Boolean(oauthClientSecret) &&
    Boolean(oauthRefreshToken);

  if (refreshingCreds) {
    const info = await fetchGoogleAdsCustomerInfo({
      customerId,
      managerId,
      developerToken,
      oauthClientId,
      oauthClientSecret,
      oauthRefreshToken,
    });
    columns.ad_account_id = info.customerId || customerId;
    if (info.currency && !form.currencyCode.trim()) {
      columns.currency_code = info.currency;
    }
    columns.developer_token = developerToken;
    columns.oauth_client_id = oauthClientId;
    columns.oauth_client_secret = oauthClientSecret;
    columns.oauth_refresh_token = oauthRefreshToken;
  }

  const { data, error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update(columns)
    .eq("id", id)
    .select(DB.GROWTH_AD_ACCOUNTS.SELECT)
    .single();

  if (error) throw new Error(error.message);

  const account = mapAd(data as AdRow);
  if (refreshingCreds) {
    await clearAdCachedMetrics(id);
    await triggerGoogleAdAccountBackfill(account.id, undefined, options);
  }

  return account;
}

export async function deleteAdAccount(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}
