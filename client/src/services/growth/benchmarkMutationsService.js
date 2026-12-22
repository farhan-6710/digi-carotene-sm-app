import { toBenchmarkInsertColumns } from "@/services/growth/benchmarkColumns";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

const benchmarksTable = (level) => supabase.from(LEARNING_TABLES[level].benchmarks.TABLE);

async function updateBenchmark(level, id, values) {
  const { error } = await benchmarksTable(level).update(values).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Only one benchmark per campaign or ad set is active: retire the current one first. */
async function supersedeActive(level, adAccountId, entityId) {
  const { error } = await benchmarksTable(level)
    .update({ status: "superseded", superseded_at: new Date().toISOString() })
    .eq("ad_account_id", adAccountId)
    .eq(LEARNING_TABLES[level].idColumn, entityId)
    .eq("status", "active");
  if (error) throw new Error(error.message);
}

/** Saves a benchmark as active, or as pending when it needs approval. */
export async function saveBenchmark(level, entityId, input) {
  const status = input.requireApproval ? "pending" : "active";
  if (status === "active") await supersedeActive(level, input.adAccountId, entityId);

  const { error } = await benchmarksTable(level).insert({
    ...toBenchmarkInsertColumns(input, status),
    [LEARNING_TABLES[level].idColumn]: entityId,
  });
  if (error) throw new Error(error.message);
}

export async function approveBenchmark(level, id, approvedBy) {
  const { idColumn } = LEARNING_TABLES[level];
  const { data, error } = await benchmarksTable(level).select(`ad_account_id, ${idColumn}`).eq("id", id).single();
  if (error) throw new Error(error.message);

  const pending = data;
  await supersedeActive(level, pending.ad_account_id, pending[idColumn] ?? "");
  await updateBenchmark(level, id, {
    status: "active",
    approved_by: approvedBy,
    approved_at: new Date().toISOString(),
  });
}

export const rejectBenchmark = (level, id) =>
  updateBenchmark(level, id, { status: "rejected" });

export const dismissNewBest = (level, id, untilDate) =>
  updateBenchmark(level, id, { new_best_dismissed_until: untilDate });
