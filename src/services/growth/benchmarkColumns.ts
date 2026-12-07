import type {
  BenchmarkStatus,
  SaveBenchmarkInput,
} from "@/features/growth-and-analytics/types/benchmarks";
import { toPgDaterange } from "@/services/growth/learningDaterange";

/** Insert columns shared by campaign and adset benchmarks (adset adds `adset_id`). */
export function toBenchmarkInsertColumns(input: SaveBenchmarkInput, status: BenchmarkStatus) {
  return {
    ad_account_id: input.adAccountId,
    campaign_id: input.campaignId,
    platform: input.platform,
    mode: input.mode,
    method: input.method ?? null,
    window_days: input.windowDays ?? null,
    lookback_days: input.lookbackDays ?? null,
    min_results: input.minResults ?? null,
    values: input.values,
    locked_kpis: input.lockedKpis ?? [],
    edited_kpis: input.editedKpis ?? [],
    best_windows: (input.bestWindows ?? []).map(toPgDaterange),
    eligible_windows: input.eligibleWindows ?? 0,
    excluded: input.excluded ?? {},
    currency: input.currency,
    reason: input.reason ?? null,
    agreed_with: input.agreedWith ?? null,
    agreed_on: input.agreedOn ?? null,
    status,
    auto_advance: input.autoAdvance ?? false,
    suggest_updates: input.suggestUpdates ?? true,
    created_by: input.createdBy ?? null,
    approved_by: status === "active" ? (input.createdBy ?? null) : null,
    approved_at: status === "active" ? new Date().toISOString() : null,
  };
}
