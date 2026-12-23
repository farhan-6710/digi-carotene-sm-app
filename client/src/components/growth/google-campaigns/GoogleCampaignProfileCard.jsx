import { GoogleCampaignDailyMetricsTable } from "@/components/growth/google-campaigns/GoogleCampaignDailyMetricsTable";
import { AdsetsTable } from "@/components/growth/tables/AdsetsTable";
import { StatusBadge } from "@/components/growth/shared/StatusBadge";
import { googleCampaignChildEntityLabel, resolveGoogleCampaignType } from "@/utils/growth/campaigns/campaignTypeUtils";
import { GOOGLE_CAMPAIGN_TYPE_LABEL, GOOGLE_CORE_KPI_IDS, GOOGLE_KPIS } from "@/constants/growth/campaigns/googleKpis";
import { buildGoogleKpiValues, formatGoogleKpiValue } from "@/utils/growth/campaigns/googleKpiUtils";

// The card of one Google campaign: the numbers that fit its type, then its ad groups and days
export function GoogleCampaignProfileCard({ view, adAccountId, periodLabel = "All time" }) {
  const typeId = resolveGoogleCampaignType(view.objective);
  const typeLabel = GOOGLE_CAMPAIGN_TYPE_LABEL[typeId];
  const childEntity = googleCampaignChildEntityLabel(typeId);
  const values = buildGoogleKpiValues(view);

  const details = [
    { label: "Ad account", value: view.account_name },
    { label: "Campaign type", value: typeLabel },
    { label: "Campaign ID", value: view.campaign_id },
    { label: "Days in period", value: String(view.dailyRows.length) },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {typeLabel} campaign
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold tracking-tight">
              {view.campaign_name}
            </h2>
            <StatusBadge status={view.status} />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            KPIs for this campaign type · {periodLabel.toLowerCase()}.
          </p>
        </div>

        <div className="grid md:grid-cols-2 md:divide-x md:divide-border">
          {GOOGLE_CORE_KPI_IDS.map((id) => GOOGLE_KPIS[id]).map((kpi) => (
            <div
              key={kpi.id}
              className="flex items-center justify-between gap-4 border-b border-border px-4 py-2.5 sm:px-5"
            >
              <span className="text-sm text-muted-foreground">{kpi.label}</span>
              <span className="font-mono text-sm font-medium text-foreground">
                {formatGoogleKpiValue(kpi.format, values[kpi.id], view.currency_code)}
              </span>
            </div>
          ))}
        </div>

        <div className="divide-y divide-border border-t border-border">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-5"
            >
              <span className="text-sm text-muted-foreground">{detail.label}</span>
              <span className="text-sm font-medium text-foreground">
                {detail.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <AdsetsTable
        rows={view.adsetRows}
        campaignId={view.campaign_id}
        adAccountId={adAccountId}
        currencyCode={view.currency_code}
        platform="google_ads"
        entityLabel={childEntity}
      />

      <GoogleCampaignDailyMetricsTable
        rows={view.dailyRows}
        currencyCode={view.currency_code}
        typeId={typeId}
      />
    </div>
  );
}
