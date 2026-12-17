import type {
  CampaignBenchmark,
  CampaignKpiConfig,
  CampaignKpiKey,
  DateWindow,
} from "@/features/growth-and-analytics/types/benchmarks";
import { parseWindow } from "@/services/growth/learningDaterange";
import type { BenchmarkRow, KpiConfigRow } from "@/services/growth/learningRows";

// An ad set row puts its ad set id in `campaignId`, so both levels share the learning utils.

export function mapKpiConfig(row: KpiConfigRow): CampaignKpiConfig {
  return {
    id: row.id,
    adAccountId: row.ad_account_id,
    campaignId: row.adset_id ?? row.campaign_id,
    primaryKpi: row.primary_kpi as CampaignKpiKey,
    primaryDirection: row.primary_direction,
    secondaryKpis: (row.secondary_kpis ?? []) as CampaignKpiKey[],
    minResults: row.min_results,
    qualifiedCallSeconds: row.qualified_call_seconds,
    lastGoalChangeAt: row.last_goal_change_at,
  };
}

export function mapBenchmark(row: BenchmarkRow): CampaignBenchmark {
  const windows = (row.best_windows ?? [])
    .map(parseWindow)
    .filter((w): w is DateWindow => Boolean(w));

  return {
    id: row.id,
    adAccountId: row.ad_account_id,
    campaignId: row.adset_id ?? row.campaign_id,
    platform: row.platform,
    mode: row.mode,
    method: row.method,
    windowDays: row.window_days,
    lookbackDays: row.lookback_days,
    minResults: row.min_results,
    values: row.values ?? {},
    lockedKpis: (row.locked_kpis ?? []) as CampaignKpiKey[],
    editedKpis: (row.edited_kpis ?? []) as CampaignKpiKey[],
    bestWindows: windows,
    eligibleWindows: row.eligible_windows,
    excluded: row.excluded ?? {},
    attributionSetting: row.attribution_setting,
    currency: row.currency,
    reason: row.reason,
    agreedWith: row.agreed_with,
    agreedOn: row.agreed_on,
    status: row.status,
    autoAdvance: row.auto_advance,
    suggestUpdates: row.suggest_updates,
    needsReview: row.needs_review,
    createdBy: row.created_by,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
    supersededAt: row.superseded_at,
    newBestDismissedUntil: row.new_best_dismissed_until,
    createdAt: row.created_at,
  };
}
