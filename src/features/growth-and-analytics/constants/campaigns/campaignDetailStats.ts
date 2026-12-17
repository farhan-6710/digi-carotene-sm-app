/** Totals a campaign, ad set or ad detail card can show. */
type DetailTotals = {
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  conversions: number;
};

type DetailStatItem<Key extends keyof DetailTotals = keyof DetailTotals> = {
  key: Key;
  label: string;
  format: "currency" | "percent" | "compact";
  valueClassName?: string;
};

/** Ad set and ad stats, in order. */
export const DETAIL_STAT_ITEMS: DetailStatItem[] = [
  { key: "spend", label: "Spend", format: "currency" },
  { key: "impressions", label: "Impressions", format: "compact" },
  { key: "reach", label: "Reach", format: "compact" },
  { key: "clicks", label: "Clicks", format: "compact" },
  { key: "ctr", label: "CTR", format: "percent", valueClassName: "text-primary" },
  { key: "conversions", label: "Conversions", format: "compact", valueClassName: "text-primary" },
];

/** A campaign card leaves out reach. */
export const CAMPAIGN_DETAIL_STAT_ITEMS = DETAIL_STAT_ITEMS.filter(
  (item): item is DetailStatItem<Exclude<keyof DetailTotals, "reach">> => item.key !== "reach",
);
