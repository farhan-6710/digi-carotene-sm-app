import {
  GOOGLE_CAMPAIGN_TYPE_LABEL,
  GOOGLE_CHANNEL_TO_TYPE,
  GOOGLE_CORE_KPI_IDS,
  GOOGLE_EXTRA_KPI_IDS,
  GOOGLE_KPIS,
} from "@/constants/results/campaigns/googleKpis";
import { formatCampaignObjective, formatCompact, formatCurrency, formatNumber, formatPercent } from "@/utils/results/shared/formatters";

const twoDecimals = (value) => Number(value.toFixed(2));
// A share from 0 to 1 as a percentage. An unknown share stays unknown
const toPercent = (share) => (share === null ? null : twoDecimals(share * 100));
const divide = (total, by) => (by > 0 ? total / by : null);
const orNull = (value) => (value > 0 ? value : null);

// The Google numbers of a whole campaign or of one of its days. null: not known
export function buildGoogleKpiValues(row) {
  return {
    impressions: row.impressions,
    clicks: row.clicks,
    ctr: toPercent(divide(row.clicks, row.impressions)) ?? 0,
    spend: row.spend,
    avg_cpc: divide(row.spend, row.clicks),
    conversions: row.conversions,
    conversion_value: orNull(row.conversion_value),
    cost_per_conversion: divide(row.spend, row.conversions),
    conversion_rate: toPercent(divide(row.conversions, row.clicks)),
    roas: row.conversion_value > 0 ? divide(row.conversion_value, row.spend) : null,
    avg_cpm: orNull(row.cpm),
  };
}

// A Google number as text, or a dash when it is not known
export function formatGoogleKpiValue(format, value, currencyCode) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (format === "currency") return formatCurrency(value, currencyCode);
  if (format === "percent") return formatPercent(value);
  if (format === "compact") return formatCompact(value);
  return formatNumber(value);
}

// The type of a Google campaign. It is saved as its objective, in the words of Google
export function getGoogleCampaignType(channelType) {
  if (!channelType) return "unknown";
  const key = channelType.trim().toUpperCase().replace(/\s+/g, "_");
  return GOOGLE_CHANNEL_TO_TYPE[key] ?? "unknown";
}

// The numbers that a campaign of this type has
export function googleKpisOfType(typeId) {
  const ids = [...GOOGLE_CORE_KPI_IDS, ...(GOOGLE_EXTRA_KPI_IDS[typeId] ?? [])];
  return ids.map((id) => GOOGLE_KPIS[id]);
}

// What the parts of a Google campaign are called
export function getGoogleAdsetLabel(typeId) {
  if (typeId === "performance_max") return { plural: "Asset groups", singular: "Asset group" };
  return { plural: "Ad groups", singular: "Ad group" };
}

// The type of a Google campaign, or the objective of a Meta campaign
export function campaignTypeLabel(isGoogle, objective) {
  if (!isGoogle) return formatCampaignObjective(objective);
  return GOOGLE_CAMPAIGN_TYPE_LABEL[getGoogleCampaignType(objective)];
}
