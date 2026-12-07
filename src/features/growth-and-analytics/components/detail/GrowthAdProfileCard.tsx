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
import { cn } from "@/shared/lib/utils";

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
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-6 py-5">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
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
          <div className="border-b border-border px-6 py-5">
            <img
              src={view.thumbnailUrl}
              alt={view.adName}
              className="max-h-56 rounded-lg border border-border object-cover"
            />
          </div>
        ) : null}

        <div className="grid grid-cols-2 border-b border-border sm:grid-cols-3 lg:grid-cols-6">
          {growthAdDetailStatItems.map((item, index) => (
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
                index < growthAdDetailStatItems.length - 1 &&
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
