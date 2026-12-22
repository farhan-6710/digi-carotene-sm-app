import { GrowthDetailRow } from "@/components/growth/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/components/growth/detail/GrowthDetailStat";
import { GoogleCampaignProfileCard } from "@/components/growth/google-campaigns/GoogleCampaignProfileCard";
import { AdsetsTable } from "@/components/growth/tables/AdsetsTable";
import { CampaignDailyMetricsTable } from "@/components/growth/tables/CampaignDailyMetricsTable";
import { StatusBadge } from "@/components/growth/tables/tableBits";
import { CAMPAIGN_DETAIL_STAT_ITEMS } from "@/constants/growth/campaigns/campaignDetailStats";
import { formatDetailStatValue } from "@/utils/growth/shared/detailStatFormat";
import { formatCampaignObjective } from "@/utils/growth/shared/formatters";

// The card of one campaign: its totals, then its ad sets and days. Google campaigns have their own card
export function GrowthCampaignProfileCard({
  view,
  adAccountId,
  platform = "meta_ads",
  periodLabel = "All time",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
}) {
  if (platform === "google_ads") {
    return <GoogleCampaignProfileCard view={view} adAccountId={adAccountId} periodLabel={periodLabel} />;
  }

  const details = [
    { label: "Ad account", value: view.account_name },
    { label: "Objective", value: formatCampaignObjective(view.objective) },
    { label: "Campaign ID", value: view.campaign_id },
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
              {view.campaign_name}
            </h2>
            <StatusBadge status={view.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Performance for {periodLabel.toLowerCase()}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-5">
          {CAMPAIGN_DETAIL_STAT_ITEMS.map((item) => (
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
            />
          ))}
        </div>
      </div>

      <AdsetsTable
        rows={view.adsetRows}
        campaignId={view.campaign_id}
        adAccountId={adAccountId}
        currencyCode={view.currency_code}
        platform={platform}
      />

      <CampaignDailyMetricsTable
        rows={view.dailyRows}
        currencyCode={view.currency_code}
        breakdowns={breakdowns}
        onBreakdownsChange={onBreakdownsChange}
        demographicView={demographicView}
        isDemographicLoading={isDemographicLoading}
        showDemographicBreakdown
      />
    </div>
  );
}
