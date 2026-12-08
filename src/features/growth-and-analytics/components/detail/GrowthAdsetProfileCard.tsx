import { GrowthDetailRow } from "@/features/growth-and-analytics/components/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/features/growth-and-analytics/components/detail/GrowthDetailStat";
import { AdsTable } from "@/features/growth-and-analytics/components/tables/AdsTable";
import { StatusBadge } from "@/features/growth-and-analytics/components/tables/tableBits";
import { growthAdsetDetailStatItems } from "@/features/growth-and-analytics/constants/campaigns/adsetDetailStats";
import type { GrowthAdsetProfileCardProps } from "@/features/growth-and-analytics/types/campaignComponents";
import {
  formatDetailStatValue,
  summaryOrDash,
} from "@/features/growth-and-analytics/utils/shared/detailStatFormat";

export function GrowthAdsetProfileCard({
  view,
  adAccountId,
  platform = "meta_ads",
  periodLabel = "All time",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
}: GrowthAdsetProfileCardProps) {
  const isGoogle = platform === "google_ads";
  const details = isGoogle
    ? [
        { label: "Ad account", value: view.adAccountName },
        { label: "Ad group ID", value: view.adsetId },
      ]
    : [
        { label: "Ad account", value: view.adAccountName },
        { label: "Performance goal", value: summaryOrDash(view.performanceGoal) },
        { label: "Location", value: summaryOrDash(view.locationSummary) },
        { label: "Age", value: summaryOrDash(view.ageSummary) },
        {
          label: "Custom targeting",
          value: summaryOrDash(view.customTargetingSummary),
        },
        {
          label: "Detailed targeting",
          value: summaryOrDash(view.detailedTargetingSummary),
        },
        { label: "Placements", value: summaryOrDash(view.placementsSummary) },
        { label: "Ad set ID", value: view.adsetId },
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
              {view.adsetName}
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
          {growthAdsetDetailStatItems.map((item) => (
            <GrowthDetailStat
              key={item.label}
              label={item.label}
              value={formatDetailStatValue(
                item.format,
                item.getValue(view),
                view.currencyCode,
              )}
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
        campaignId={view.campaignId}
        adsetId={view.adsetId}
        adAccountId={adAccountId}
        currencyCode={view.currencyCode}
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
