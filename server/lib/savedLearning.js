import { BENCHMARK_COLUMNS, KPI_COLUMNS, LEVELS, toBenchmark } from "./learningLevels";

// The newest benchmark with this status, or null
async function getNewestBenchmark(supabase, table, filters) {
  const { data } = await supabase
    .from(table)
    .select(BENCHMARK_COLUMNS)
    .match(filters)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(1)
    .maybeSingle()
    .throwOnError();
  return data ? toBenchmark(data) : null;
}

// Get what was saved for a campaign or ad set: its KPI settings, its active benchmark and the one that waits
// for approval. Each is null when there is none
export async function getSavedLearning(supabase, level, filters) {
  const { kpiTable, benchmarksTable } = LEVELS[level];
  const [kpis, active_benchmark, pending_benchmark] = await Promise.all([
    supabase.from(kpiTable).select(KPI_COLUMNS).match(filters).maybeSingle().throwOnError(),
    getNewestBenchmark(supabase, benchmarksTable, { ...filters, status: "active" }),
    getNewestBenchmark(supabase, benchmarksTable, { ...filters, status: "pending" }),
  ]);
  return { kpi_config: kpis.data, active_benchmark, pending_benchmark };
}
