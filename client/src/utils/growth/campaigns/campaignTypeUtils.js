import {
  GOOGLE_CAMPAIGN_TYPE_LABEL,
  GOOGLE_CHANNEL_TO_TYPE,
  GOOGLE_CORE_KPI_IDS,
  GOOGLE_EXTRA_KPI_IDS,
  GOOGLE_KPIS,
} from "@/constants/growth/campaigns/googleKpis";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

// The type of a Google campaign. It is saved as its objective, in the words of Google
export function resolveGoogleCampaignType(channelType) {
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
export function googleCampaignChildEntityLabel(typeId) {
  if (typeId === "performance_max") return { plural: "Asset groups", singular: "Asset group" };
  return { plural: "Ad groups", singular: "Ad group" };
}

// The type of a Google campaign, or the objective of a Meta campaign
export function campaignTypeLabel(isGoogle, objective) {
  if (!isGoogle) return formatCampaignObjective(objective);
  return GOOGLE_CAMPAIGN_TYPE_LABEL[resolveGoogleCampaignType(objective)];
}
