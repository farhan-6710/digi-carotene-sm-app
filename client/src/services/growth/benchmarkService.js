import { mapBenchmark } from "@/services/growth/learningMappers";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

/** Benchmarks of one ad account, newest first. */
function selectBenchmarks(level, adAccountId) {
  const { benchmarks } = LEARNING_TABLES[level];
  const columns = benchmarks.SELECT;
  return supabase
    .from(benchmarks.TABLE)
    .select(columns)
    .eq("ad_account_id", adAccountId)
    .order("created_at", { ascending: false });
}

const toBenchmarks = (data) => (data ?? []).map(mapBenchmark);

/** The newest active or pending benchmark of a campaign or ad set. */
export async function fetchBenchmark(level, adAccountId, entityId, status) {
  const { data, error } = await selectBenchmarks(level, adAccountId)
    .eq(LEARNING_TABLES[level].idColumn, entityId)
    .eq("status", status)
    .limit(1);
  if (error) throw new Error(error.message);
  return toBenchmarks(data)[0] ?? null;
}

export async function fetchBenchmarkHistory(level, adAccountId, entityId) {
  const { data, error } = await selectBenchmarks(level, adAccountId).eq(LEARNING_TABLES[level].idColumn, entityId);
  if (error) throw new Error(error.message);
  return toBenchmarks(data);
}

/** Active campaign benchmarks of an account, for the campaign list. */
export async function fetchActiveBenchmarksForAccount(adAccountId) {
  const { data, error } = await selectBenchmarks("campaign", adAccountId).eq("status", "active");
  if (error) throw new Error(error.message);
  return toBenchmarks(data);
}
