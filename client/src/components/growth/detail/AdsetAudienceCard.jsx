import { DetailsCard } from "@/components/shared/DetailsCard";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

// Who sees the ads of a Meta ad set, and where. What Meta did not tell us is left out
export function AdsetAudienceCard({ adset }) {
  const details = [
    { label: "Goal", value: adset.performance_goal ? formatCampaignObjective(adset.performance_goal) : null },
    { label: "Age", value: adset.age_summary?.trim() },
    { label: "Location", value: adset.location_summary?.trim() },
    { label: "Placements", value: adset.placements_summary?.trim() },
    { label: "Custom targeting", value: adset.custom_targeting_summary?.trim() },
    { label: "Detailed targeting", value: adset.detailed_targeting_summary?.trim() },
  ].filter(({ value }) => value);

  return details.length > 0 ? <DetailsCard title="Who sees it" details={details} /> : null;
}
