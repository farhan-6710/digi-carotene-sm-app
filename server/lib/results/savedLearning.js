import { BENCHMARK_COLUMNS, BENCHMARKS, toBenchmark } from "./learningLevels";

// The newest benchmark with this status, or null
async function getNewestBenchmark(supabase, filters) {
  const { data } = await supabase
    .from(BENCHMARKS)
    .select(BENCHMARK_COLUMNS)
    .match(filters)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(1)
    .maybeSingle()
    .throwOnError();
  return data ? toBenchmark(data) : null;
}

// Get the active benchmark of a campaign or ad set and the one that waits for approval. Each is null when there is none.
// `item` is { ad_account_id, level, item_id }
export async function getSavedLearning(supabase, item) {
  const [active_benchmark, pending_benchmark] = await Promise.all([
    getNewestBenchmark(supabase, { ...item, status: "active" }),
    getNewestBenchmark(supabase, { ...item, status: "pending" }),
  ]);
  return { active_benchmark, pending_benchmark };
}
