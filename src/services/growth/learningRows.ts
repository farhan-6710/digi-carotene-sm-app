import type {
  BenchmarkMethod,
  BenchmarkMode,
  BenchmarkStatus,
  BenchmarkValues,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";

export type KpiConfigRow = {
  id: string;
  ad_account_id: string;
  campaign_id: string;
  primary_kpi: string;
  primary_direction: KpiDirection;
  secondary_kpis: string[] | null;
  min_results: number;
  qualified_call_seconds: number;
  last_goal_change_at: string | null;
};

export type BenchmarkRow = {
  id: string;
  ad_account_id: string;
  campaign_id: string;
  platform: AdAccountKind;
  mode: BenchmarkMode;
  method: BenchmarkMethod | null;
  window_days: number | null;
  lookback_days: number | null;
  min_results: number | null;
  values: BenchmarkValues;
  locked_kpis: string[] | null;
  edited_kpis: string[] | null;
  best_windows: string[] | null;
  eligible_windows: number;
  excluded: Record<string, number> | null;
  attribution_setting: string | null;
  currency: string;
  reason: string | null;
  agreed_with: string | null;
  agreed_on: string | null;
  status: BenchmarkStatus;
  auto_advance: boolean;
  suggest_updates: boolean;
  needs_review: boolean;
  created_by: string | null;
  approved_by: string | null;
  approved_at: string | null;
  superseded_at: string | null;
  new_best_dismissed_until: string | null;
  created_at: string;
};

export type AdsetKpiConfigRow = KpiConfigRow & { adset_id: string };

export type AdsetBenchmarkRow = BenchmarkRow & { adset_id: string };
