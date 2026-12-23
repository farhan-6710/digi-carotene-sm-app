import { FadeIn } from "@/components/shared/FadeIn";
import { summaryOrDash } from "@/utils/growth/shared/detailStatFormat";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

// Who sees the ads of a Meta ad set, and where
export function AdsetAudienceCard({ adset }) {
  const facts = [
    { label: "Goal", value: formatCampaignObjective(adset.performance_goal) },
    { label: "Age", value: summaryOrDash(adset.age_summary) },
    { label: "Location", value: summaryOrDash(adset.location_summary) },
    { label: "Placements", value: summaryOrDash(adset.placements_summary) },
    { label: "Custom targeting", value: summaryOrDash(adset.custom_targeting_summary) },
    { label: "Detailed targeting", value: summaryOrDash(adset.detailed_targeting_summary) },
  ];

  return (
    <FadeIn as="section" className="raised-card p-4 sm:p-5">
      <h2 className="section-title">Who sees it</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {facts.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </FadeIn>
  );
}
