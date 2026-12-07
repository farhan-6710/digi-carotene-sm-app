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
import { cn } from "@/shared/lib/utils";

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
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-5">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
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

        <div className="grid grid-cols-2 border-b border-border sm:grid-cols-3 lg:grid-cols-6">
          {growthAdsetDetailStatItems.map((item, index) => (
            <GrowthDetailStat
              key={item.label}
              label={item.label}
              value={formatDetailStatValue(
                item.format,
                item.getValue(view),
                view.currencyCode,
              )}
              valueClassName={item.valueClassName}
              className={cn(
                "px-6 py-4",
                index < growthAdsetDetailStatItems.length - 1 &&
                  "lg:border-r lg:border-border",
                index % 2 === 0 && "border-r border-border sm:border-r",
                index < 4 && "border-b border-border lg:border-b-0",
              )}
            />
          ))}
        </div>

        <div className="divide-y divide-border">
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
