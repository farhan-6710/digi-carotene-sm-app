import type { LearningLevel, SaveBenchmarkInput } from "@/features/growth-and-analytics/types/benchmarks";
import { toBenchmarkInsertColumns } from "@/services/growth/benchmarkColumns";
import type { BenchmarkRow } from "@/services/growth/learningRows";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

const benchmarksTable = (level: LearningLevel) => supabase.from(LEARNING_TABLES[level].benchmarks.TABLE);

async function updateBenchmark(level: LearningLevel, id: string, values: Record<string, unknown>): Promise<void> {
  const { error } = await benchmarksTable(level).update(values).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Only one benchmark per campaign or ad set is active: retire the current one first. */
async function supersedeActive(level: LearningLevel, adAccountId: string, entityId: string): Promise<void> {
  const { error } = await benchmarksTable(level)
    .update({ status: "superseded", superseded_at: new Date().toISOString() })
    .eq("ad_account_id", adAccountId)
    .eq(LEARNING_TABLES[level].idColumn, entityId)
    .eq("status", "active");
  if (error) throw new Error(error.message);
}

/** Saves a benchmark as active, or as pending when it needs approval. */
export async function saveBenchmark(level: LearningLevel, entityId: string, input: SaveBenchmarkInput): Promise<void> {
  const status = input.requireApproval ? "pending" : "active";
  if (status === "active") await supersedeActive(level, input.adAccountId, entityId);

  const { error } = await benchmarksTable(level).insert({
    ...toBenchmarkInsertColumns(input, status),
    [LEARNING_TABLES[level].idColumn]: entityId,
  });
  if (error) throw new Error(error.message);
}

export async function approveBenchmark(level: LearningLevel, id: string, approvedBy: string | null): Promise<void> {
  const { idColumn } = LEARNING_TABLES[level];
  const { data, error } = await benchmarksTable(level).select(`ad_account_id, ${idColumn}`).eq("id", id).single();
  if (error) throw new Error(error.message);

  const pending = data as unknown as Pick<BenchmarkRow, "ad_account_id" | "campaign_id" | "adset_id">;
  await supersedeActive(level, pending.ad_account_id, pending[idColumn] ?? "");
  await updateBenchmark(level, id, {
    status: "active",
    approved_by: approvedBy,
    approved_at: new Date().toISOString(),
  });
}

export const rejectBenchmark = (level: LearningLevel, id: string): Promise<void> =>
  updateBenchmark(level, id, { status: "rejected" });

export const dismissNewBest = (level: LearningLevel, id: string, untilDate: string): Promise<void> =>
  updateBenchmark(level, id, { new_best_dismissed_until: untilDate });
