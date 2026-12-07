import type {
  BenchmarkStatus,
  CampaignBenchmark,
  SaveAdsetBenchmarkInput,
} from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { toBenchmarkInsertColumns } from "@/services/growth/benchmarkColumns";
import { mapAdsetBenchmark } from "@/services/growth/learningMappers";
import type { AdsetBenchmarkRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function saveAdsetBenchmark(
  input: SaveAdsetBenchmarkInput,
): Promise<CampaignBenchmark> {
  const status: BenchmarkStatus = input.requireApproval ? "pending" : "active";

  if (status === "active") {
    const { error: supersedeError } = await supabase
      .from(DB.ADSET_BENCHMARKS.TABLE)
      .update({
        status: "superseded",
        superseded_at: new Date().toISOString(),
      })
      .eq("ad_account_id", input.adAccountId)
      .eq("adset_id", input.adsetId)
      .eq("status", "active");

    if (supersedeError) throw new Error(supersedeError.message);
  }

  const { data, error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .insert({
      ...toBenchmarkInsertColumns(input, status),
      adset_id: input.adsetId,
    })
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapAdsetBenchmark(data as AdsetBenchmarkRow);
}

export async function approveAdsetBenchmark(
  benchmarkId: string,
  approvedBy: string | null,
): Promise<CampaignBenchmark> {
  const { data: pending, error: fetchError } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .eq("id", benchmarkId)
    .single();

  if (fetchError) throw new Error(fetchError.message);
  const row = pending as AdsetBenchmarkRow;

  const { error: supersedeError } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .update({
      status: "superseded",
      superseded_at: new Date().toISOString(),
    })
    .eq("ad_account_id", row.ad_account_id)
    .eq("adset_id", row.adset_id)
    .eq("status", "active");

  if (supersedeError) throw new Error(supersedeError.message);

  const { data, error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .update({
      status: "active",
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
    })
    .eq("id", benchmarkId)
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapAdsetBenchmark(data as AdsetBenchmarkRow);
}

export async function rejectAdsetBenchmark(benchmarkId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .update({ status: "rejected" })
    .eq("id", benchmarkId);

  if (error) throw new Error(error.message);
}

export async function dismissAdsetNewBestFlag(
  benchmarkId: string,
  untilDate: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .update({ new_best_dismissed_until: untilDate })
    .eq("id", benchmarkId);

  if (error) throw new Error(error.message);
}
