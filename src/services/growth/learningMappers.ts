import type {
  CampaignBenchmark,
  CampaignKpiConfig,
  CampaignKpiKey,
  DateWindow,
} from "@/features/growth-and-analytics/types/benchmarks";
import { parseWindow } from "@/services/growth/learningDaterange";
import type {
  AdsetBenchmarkRow,
  AdsetKpiConfigRow,
  BenchmarkRow,
  KpiConfigRow,
} from "@/services/growth/learningRows";

function mapKpiConfigRow(row: KpiConfigRow, scopeId: string): CampaignKpiConfig {
  return {
    id: row.id,
    adAccountId: row.ad_account_id,
    campaignId: scopeId,
    primaryKpi: row.primary_kpi as CampaignKpiKey,
    primaryDirection: row.primary_direction,
    secondaryKpis: (row.secondary_kpis ?? []) as CampaignKpiKey[],
    minResults: row.min_results,
    qualifiedCallSeconds: row.qualified_call_seconds,
    lastGoalChangeAt: row.last_goal_change_at,
  };
}

function mapBenchmarkRow(row: BenchmarkRow, scopeId: string): CampaignBenchmark {
  const windows = (row.best_windows ?? [])
    .map(parseWindow)
    .filter((w): w is DateWindow => Boolean(w));

  return {
    id: row.id,
    adAccountId: row.ad_account_id,
    campaignId: scopeId,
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

export function mapCampaignKpiConfig(row: KpiConfigRow): CampaignKpiConfig {
  return mapKpiConfigRow(row, row.campaign_id);
}

export function mapCampaignBenchmark(row: BenchmarkRow): CampaignBenchmark {
  return mapBenchmarkRow(row, row.campaign_id);
}

/** Map to CampaignKpiConfig — campaignId holds adset_id for shared Learning UI. */
export function mapAdsetKpiConfig(row: AdsetKpiConfigRow): CampaignKpiConfig {
  return mapKpiConfigRow(row, row.adset_id);
}

/** Map to CampaignBenchmark — campaignId holds adset_id for shared Learning UI. */
export function mapAdsetBenchmark(row: AdsetBenchmarkRow): CampaignBenchmark {
  return mapBenchmarkRow(row, row.adset_id);
}
