import { GrowthDetailRow } from "@/features/growth-and-analytics/components/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/features/growth-and-analytics/components/detail/GrowthDetailStat";
import { AdDailyMetricsTable } from "@/features/growth-and-analytics/components/tables/AdDailyMetricsTable";
import { StatusBadge } from "@/features/growth-and-analytics/components/tables/tableBits";
import { growthAdDetailStatItems } from "@/features/growth-and-analytics/constants/campaigns/adDetailStats";
import type { GrowthAdProfileCardProps } from "@/features/growth-and-analytics/types/campaignComponents";
import {
  formatDetailStatValue,
  summaryOrDash,
} from "@/features/growth-and-analytics/utils/shared/detailStatFormat";

export function GrowthAdProfileCard({
  view,
  platform = "meta_ads",
  periodLabel = "All time",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
}: GrowthAdProfileCardProps) {
  const isGoogle = platform === "google_ads";
  const details = isGoogle
    ? [
        { label: "Ad account", value: view.adAccountName },
        { label: "Ad ID", value: view.adId },
      ]
    : [
        { label: "Ad account", value: view.adAccountName },
        { label: "Primary text", value: summaryOrDash(view.primaryText) },
        { label: "Headline", value: summaryOrDash(view.headline) },
        { label: "Ad ID", value: view.adId },
      ];

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Ad details
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">
              {view.adName}
            </h2>
            <StatusBadge status={view.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {isGoogle
              ? `Daily performance for ${periodLabel.toLowerCase()}.`
              : `Creative and daily performance for ${periodLabel.toLowerCase()}.`}
          </p>
        </div>

        {view.thumbnailUrl ? (
          <div className="border-b border-border px-4 py-4 sm:px-5">
            <img
              src={view.thumbnailUrl}
              alt={view.adName}
              className="max-h-56 rounded-lg border border-border object-cover"
            />
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
          {growthAdDetailStatItems.map((item) => (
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

      <AdDailyMetricsTable
        rows={view.dailyRows}
        currencyCode={view.currencyCode}
        breakdowns={breakdowns}
        onBreakdownsChange={onBreakdownsChange}
        demographicView={demographicView}
        isDemographicLoading={isDemographicLoading}
        showDemographicBreakdown={!isGoogle}
      />
    </div>
  );
}
