import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type OrganicAccount = {
  id: string;
  platform: GrowthPlatform;
  accountName: string;
  accountId: string;
  followers: number;
  isActive: boolean;
  clientId: string | null;
  /** Last successful organic metrics sync (ISO). Null until first full sync. */
  lastSyncedAt: string | null;
};

export type AdAccount = {
  id: string;
  clientId: string | null;
  clientName: string;
  accountName: string;
  adAccountId: string;
  currencyCode: string;
  platform: AdAccountKind;
  /** Google Ads MCC / manager id (no hyphens). Empty for Meta. */
  managerId: string;
  /** Last successful ads metrics sync (ISO). Null until first sync after migration. */
  lastSyncedAt: string | null;
};

export type Currency = {
  code: string;
  name: string;
  symbol: string;
};

export type OrganicAccountForm = {
  platform: GrowthPlatform;
  accountName: string;
  accountId: string;
  accessToken: string;
  clientId: string;
  // Only used to seed the client selector label when editing.
  clientName: string;
};

export type AdAccountForm = {
  platform: AdAccountKind;
  clientId: string;
  // Only used to seed the client selector label when editing.
  clientName: string;
  accountName: string;
  /** Meta: act_… · Google: 10-digit customer id (hyphens ok). */
  adAccountId: string;
  accessToken: string;
  currencyCode: string;
  /** Google Ads MCC / manager id — required when using MCC access. */
  managerId: string;
  developerToken: string;
  oauthClientId: string;
  oauthClientSecret: string;
  oauthRefreshToken: string;
};

/** Campaign Learning Tab types (PDF §2, §7, §9). */
