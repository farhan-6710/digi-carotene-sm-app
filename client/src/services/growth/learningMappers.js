import { parseWindow } from "@/services/growth/learningDaterange";

// An ad set row puts its ad set id in `campaignId`, so both levels share the learning utils.

export function mapKpiConfig(row) {
  return {
    id: row.id,
    adAccountId: row.ad_account_id,
    campaignId: row.adset_id ?? row.campaign_id,
    primaryKpi: row.primary_kpi,
    primaryDirection: row.primary_direction,
    secondaryKpis: row.secondary_kpis ?? [],
    minResults: row.min_results,
    qualifiedCallSeconds: row.qualified_call_seconds,
    lastGoalChangeAt: row.last_goal_change_at,
  };
}

export function mapBenchmark(row) {
  const windows = (row.best_windows ?? [])
    .map(parseWindow)
    .filter((w) => Boolean(w));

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
    lockedKpis: row.locked_kpis ?? [],
    editedKpis: row.edited_kpis ?? [],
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
