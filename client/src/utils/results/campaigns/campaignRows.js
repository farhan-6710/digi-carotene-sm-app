import { ALL } from "@/constants/results/campaigns/campaignTables";
import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/constants/results/learning/learning";
import { defaultKpisForCampaign } from "@/utils/results/learning/defaultCampaignKpis";
import { compareWithTarget, gapToStatus } from "@/utils/results/learning/gapStatus";
import { kpisFromMetricRows, readKpiValue, totalResults } from "@/utils/results/learning/kpiValues";
import { getUsualDayTargets } from "@/utils/results/learning/usualDay";

const STATUS_ORDER = ["Active", "Paused", "Completed"];

const sum = (rows, column) => rows.reduce((total, row) => total + row[column], 0);

// One row for each campaign with the totals of its days: active ones first, then by spend.
// The days come oldest first, so the name, status and goal are those of the newest day
export function buildCampaignRows(days) {
  const ids = [...new Set(days.map((day) => day.campaign_id))];

  return ids
    .map((id) => {
      const campaignDays = days.filter((day) => day.campaign_id === id);
      const newestDay = campaignDays.at(-1);
      const impressions = sum(campaignDays, "impressions");
      const clicks = sum(campaignDays, "clicks");
      return {
        id,
        name: newestDay.campaign_name,
        status: newestDay.status,
        objective: campaignDays.findLast((day) => day.objective)?.objective ?? campaignDays[0].objective,
        spend: sum(campaignDays, "spend"),
        impressions,
        clicks,
        ctr: impressions ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
        conversions: sum(campaignDays, "conversions"),
      };
    })
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || b.spend - a.spend);
}

// Add to each campaign its main KPI and how far it is from its benchmark, or from a usual day without one
export function compareCampaigns(rows, days, benchmarks, platform) {
  return rows.map((row) => {
    const campaignDays = days.filter((day) => day.campaign_id === row.id);
    const benchmark = benchmarks.find((one) => one.campaign_id === row.id);
    const { primary_kpi, primary_direction } = defaultKpisForCampaign(platform, row.objective);

    const current = readKpiValue(kpisFromMetricRows(campaignDays), primary_kpi);
    const targets = benchmark?.values ?? getUsualDayTargets(campaignDays, [primary_kpi]);
    const { target, gap } = compareWithTarget(primary_kpi, current, targets, primary_direction);
    const hasEnoughResults = totalResults(campaignDays) >= BENCHMARK_DEFAULT_MIN_RESULTS;

    return {
      ...row,
      primaryKpiCurrent: current,
      primaryKpiKey: primary_kpi,
      benchmarkValue: target,
      gap,
      gapStatus: benchmark || target !== null ? gapToStatus(gap, hasEnoughResults) : null,
      hasBenchmark: Boolean(benchmark),
    };
  });
}

// The campaigns that fit the search and the filters
export function filterCampaigns(campaigns, { search, status, result }) {
  const text = search.trim().toLowerCase();

  return campaigns.filter(
    (campaign) =>
      campaign.name.toLowerCase().includes(text) &&
      (status === ALL || campaign.status === status) &&
      (result === ALL || (campaign.gapStatus ?? "not_enough_data") === result),
  );
}
