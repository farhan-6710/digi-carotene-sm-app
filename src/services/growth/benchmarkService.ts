import type { CampaignBenchmark, LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import { mapBenchmark } from "@/services/growth/learningMappers";
import type { BenchmarkRow } from "@/services/growth/learningRows";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

/** Benchmarks of one ad account, newest first. */
function selectBenchmarks(level: LearningLevel, adAccountId: string) {
  const { benchmarks } = LEARNING_TABLES[level];
  const columns: string = benchmarks.SELECT;
  return supabase
    .from(benchmarks.TABLE)
    .select(columns)
    .eq("ad_account_id", adAccountId)
    .order("created_at", { ascending: false });
}

const toBenchmarks = (data: unknown): CampaignBenchmark[] => ((data ?? []) as BenchmarkRow[]).map(mapBenchmark);

/** The newest active or pending benchmark of a campaign or ad set. */
export async function fetchBenchmark(
  level: LearningLevel,
  adAccountId: string,
  entityId: string,
  status: "active" | "pending",
): Promise<CampaignBenchmark | null> {
  const { data, error } = await selectBenchmarks(level, adAccountId)
    .eq(LEARNING_TABLES[level].idColumn, entityId)
    .eq("status", status)
    .limit(1);
  if (error) throw new Error(error.message);
  return toBenchmarks(data)[0] ?? null;
}

export async function fetchBenchmarkHistory(
  level: LearningLevel,
  adAccountId: string,
  entityId: string,
): Promise<CampaignBenchmark[]> {
  const { data, error } = await selectBenchmarks(level, adAccountId).eq(LEARNING_TABLES[level].idColumn, entityId);
  if (error) throw new Error(error.message);
  return toBenchmarks(data);
}

/** Active campaign benchmarks of an account, for the campaign list. */
export async function fetchActiveBenchmarksForAccount(adAccountId: string): Promise<CampaignBenchmark[]> {
  const { data, error } = await selectBenchmarks("campaign", adAccountId).eq("status", "active");
  if (error) throw new Error(error.message);
  return toBenchmarks(data);
}
