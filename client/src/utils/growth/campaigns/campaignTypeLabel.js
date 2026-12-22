import { GOOGLE_CAMPAIGN_TYPE_LABEL } from "@/constants/growth/campaigns/googleCampaignTypeMatrix";
import { resolveGoogleCampaignType } from "@/utils/growth/campaigns/resolveGoogleCampaignType";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

export function campaignTypeLabel(isGoogle, objective) {
  if (!isGoogle) return formatCampaignObjective(objective);
  return GOOGLE_CAMPAIGN_TYPE_LABEL[resolveGoogleCampaignType(objective)];
}
