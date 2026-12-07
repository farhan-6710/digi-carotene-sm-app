import { GOOGLE_CAMPAIGN_TYPE_LABEL } from "@/features/growth-and-analytics/constants/campaigns/googleCampaignTypeMatrix";
import { resolveGoogleCampaignType } from "@/features/growth-and-analytics/utils/campaigns/resolveGoogleCampaignType";
import { formatCampaignObjective } from "@/features/growth-and-analytics/utils/shared/formatters";

export function campaignTypeLabel(
  isGoogle: boolean,
  objective: string | null,
): string {
  if (!isGoogle) return formatCampaignObjective(objective);
  return GOOGLE_CAMPAIGN_TYPE_LABEL[resolveGoogleCampaignType(objective)];
}
