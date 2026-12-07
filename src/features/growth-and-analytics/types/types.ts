export type GrowthPlatform = "instagram" | "facebook";

/** Paid ads platforms on `growth_ad_accounts.platform`. */
export type AdAccountKind = "meta_ads" | "google_ads";

// `from`/`to` are `yyyy-MM-dd`; omit both for "all time".
export type GrowthDateRange = { from?: string; to?: string };

/** Progress payload for organic + ads on-demand backfill/refetch. */
export type BackfillProgress = {
  completed: number;
  total: number;
  /** Short human label for the modal (not a dev log). */
  label: string;
};

export type MetaOrganicInfo = {
  accountName: string;
  followers: number;
  profilePicture: string | null;
};

export type MetaAdInfo = {
  accountName: string;
  currency: string;
};

export type TrendPoint = {
  label: string;
  value: number;
};

export type CategoryDatum = {
  key: string;
  label: string;
  value: number;
  color: string;
};

export type LabeledValue = {
  label: string;
  value: number;
};

export type SpendPoint = {
  date: string;
  label: string;
  spend: number;
  conversions: number;
};

export type SpendTrendGranularity = "day" | "month";

export type SpendTrend = {
  points: SpendPoint[];
  granularity: SpendTrendGranularity;
};
