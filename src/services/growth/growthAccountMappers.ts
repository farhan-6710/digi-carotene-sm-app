import type { AdAccount, OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

export type OrganicRow = {
  id: string;
  platform: OrganicAccount["platform"];
  account_name: string;
  account_id: string;
  followers: number;
  is_active: boolean;
  client_id: string | null;
  last_synced_at?: string | null;
};

export type AdRow = {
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

export function mapOrganic(row: OrganicRow): OrganicAccount {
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

export function mapAd(row: AdRow): AdAccount {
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

export function normalizeClientId(clientId: string): string | null {
  const trimmed = clientId.trim();
  return trimmed === "" ? null : trimmed;
}

export function normalizeMetaAdAccountId(adAccountId: string): string {
  const trimmed = adAccountId.trim();
  return trimmed.startsWith("act_") ? trimmed : `act_${trimmed}`;
}

export function isDuplicateAccountError(message: string): boolean {
  return (
    message.includes("growth_organic_accounts_platform_account_id_key") ||
    message.includes("growth_ad_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ad_accounts_ad_account_id_key") ||
    message.includes("growth_ads_accounts_platform_ad_account_id_key") ||
    message.includes("growth_ads_accounts_ad_account_id_key") ||
    message.includes("duplicate key")
  );
}
