import { GrowthDetailRow } from "@/features/growth-and-analytics/components/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/features/growth-and-analytics/components/detail/GrowthDetailStat";
import { googleCampaignTypeSwitch } from "@/features/growth-and-analytics/components/google-campaigns/googleCampaignTypeSwitch";
import { AdsetsTable } from "@/features/growth-and-analytics/components/tables/AdsetsTable";
import { CampaignDailyMetricsTable } from "@/features/growth-and-analytics/components/tables/CampaignDailyMetricsTable";
import { StatusBadge } from "@/features/growth-and-analytics/components/tables/tableBits";
import { growthCampaignDetailStatItems } from "@/features/growth-and-analytics/constants/campaigns/campaignDetailStats";
import type { GrowthCampaignProfileCardProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { formatDetailStatValue } from "@/features/growth-and-analytics/utils/shared/detailStatFormat";
import { formatCampaignObjective } from "@/features/growth-and-analytics/utils/shared/formatters";

export function GrowthCampaignProfileCard({
  view,
  adAccountId,
  platform = "meta_ads",
  periodLabel = "All time",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
}: GrowthCampaignProfileCardProps) {
  if (platform === "google_ads") {
    return googleCampaignTypeSwitch({
      view,
      adAccountId,
      periodLabel,
    });
  }

  const details = [
    { label: "Ad account", value: view.adAccountName },
    { label: "Objective", value: formatCampaignObjective(view.objective) },
    { label: "Campaign ID", value: view.campaignId },
    { label: "Days in period", value: String(view.dailyRows.length) },
  ];

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Campaign details
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">
              {view.campaignName}
            </h2>
            <StatusBadge status={view.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Performance for {periodLabel.toLowerCase()}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-5">
          {growthCampaignDetailStatItems.map((item) => (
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
            />
          ))}
        </div>
      </div>

      <AdsetsTable
        rows={view.adsetRows}
        campaignId={view.campaignId}
        adAccountId={adAccountId}
        currencyCode={view.currencyCode}
        platform={platform}
      />

      <CampaignDailyMetricsTable
        rows={view.dailyRows}
        currencyCode={view.currencyCode}
        breakdowns={breakdowns}
        onBreakdownsChange={onBreakdownsChange}
        demographicView={demographicView}
        isDemographicLoading={isDemographicLoading}
        showDemographicBreakdown
      />
    </div>
  );
}
