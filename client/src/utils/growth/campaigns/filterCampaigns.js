import { ALL } from "@/constants/growth/campaigns/campaignTables";

// The campaigns that fit the search and the filters
export function filterCampaigns(campaigns, { search, status, result }) {
  const text = search.trim().toLowerCase();

  return campaigns.filter(
    (campaign) =>
      campaign.name.toLowerCase().includes(text) &&
      (status === ALL || campaign.status === status) &&
      (result === ALL || (campaign.gapStatus ?? "not_enough_data") === result),
  );
}
