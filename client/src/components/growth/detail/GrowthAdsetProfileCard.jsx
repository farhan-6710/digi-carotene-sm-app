import { GrowthDetailRow } from "@/components/growth/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/components/growth/detail/GrowthDetailStat";
import { AdsTable } from "@/components/growth/tables/AdsTable";
import { StatusBadge } from "@/components/growth/tables/tableBits";
import { DETAIL_STAT_ITEMS } from "@/constants/growth/campaigns/campaignDetailStats";
import {
  formatDetailStatValue,
  summaryOrDash,
} from "@/utils/growth/shared/detailStatFormat";

// The card of one ad set (Google: ad group): its audience and totals, then its ads
export function GrowthAdsetProfileCard({
  view,
  adAccountId,
  platform = "meta_ads",
  periodLabel = "All time",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
}) {
  const isGoogle = platform === "google_ads";
  const details = isGoogle
    ? [
        { label: "Ad account", value: view.account_name },
        { label: "Ad group ID", value: view.adset_id },
      ]
    : [
        { label: "Ad account", value: view.account_name },
        { label: "Performance goal", value: summaryOrDash(view.performance_goal) },
        { label: "Location", value: summaryOrDash(view.location_summary) },
        { label: "Age", value: summaryOrDash(view.age_summary) },
        {
          label: "Custom targeting",
          value: summaryOrDash(view.custom_targeting_summary),
        },
        {
          label: "Detailed targeting",
          value: summaryOrDash(view.detailed_targeting_summary),
        },
        { label: "Placements", value: summaryOrDash(view.placements_summary) },
        { label: "Ad set ID", value: view.adset_id },
      ];

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {isGoogle ? "Ad group details" : "Ad set details"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">
              {view.adset_name}
            </h2>
            <StatusBadge status={view.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {isGoogle
              ? `Performance for ${periodLabel.toLowerCase()}.`
              : `Audience, placement, and performance for ${periodLabel.toLowerCase()}.`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
          {DETAIL_STAT_ITEMS.map((item) => (
            <GrowthDetailStat
              key={item.label}
              label={item.label}
              value={formatDetailStatValue(item.format, view[item.key], view.currency_code)}
              valueClassName={item.valueClassName}
              className="bg-card px-4 py-3 max-sm:last:odd:col-span-2 sm:px-5"
            />
          ))}
        </div>

        <div className="divide-y divide-border/60">
          {details.map((detail) => (
            <GrowthDetailRow
              key={detail.label}
              label={detail.label}
              value={detail.value}
              valueClassName="max-w-xl text-right text-sm text-foreground"
            />
          ))}
        </div>
      </div>

      <AdsTable
        rows={view.adRows}
        campaignId={view.campaign_id}
        adsetId={view.adset_id}
        adAccountId={adAccountId}
        currencyCode={view.currency_code}
        platform={platform}
        breakdowns={breakdowns}
        onBreakdownsChange={onBreakdownsChange}
        demographicView={demographicView}
        isDemographicLoading={isDemographicLoading}
        showDemographicBreakdown={!isGoogle}
      />
    </div>
  );
}
