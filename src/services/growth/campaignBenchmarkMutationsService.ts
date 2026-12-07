import type {
  BenchmarkStatus,
  CampaignBenchmark,
  SaveBenchmarkInput,
} from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { toBenchmarkInsertColumns } from "@/services/growth/benchmarkColumns";
import { mapCampaignBenchmark } from "@/services/growth/learningMappers";
import type { BenchmarkRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function saveCampaignBenchmark(
  input: SaveBenchmarkInput,
): Promise<CampaignBenchmark> {
  const status: BenchmarkStatus = input.requireApproval ? "pending" : "active";

  if (status === "active") {
    const { error: supersedeError } = await supabase
      .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
      .update({
        status: "superseded",
        superseded_at: new Date().toISOString(),
      })
      .eq("ad_account_id", input.adAccountId)
      .eq("campaign_id", input.campaignId)
      .eq("status", "active");

    if (supersedeError) throw new Error(supersedeError.message);
  }

  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .insert({
      ...toBenchmarkInsertColumns(input, status),
    })
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapCampaignBenchmark(data as BenchmarkRow);
}

export async function approveCampaignBenchmark(
  benchmarkId: string,
  approvedBy: string | null,
): Promise<CampaignBenchmark> {
  const { data: pending, error: fetchError } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .eq("id", benchmarkId)
    .single();

  if (fetchError) throw new Error(fetchError.message);
  const row = pending as BenchmarkRow;

  const { error: supersedeError } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .update({
      status: "superseded",
      superseded_at: new Date().toISOString(),
    })
    .eq("ad_account_id", row.ad_account_id)
    .eq("campaign_id", row.campaign_id)
    .eq("status", "active");

  if (supersedeError) throw new Error(supersedeError.message);

  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .update({
      status: "active",
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
    })
    .eq("id", benchmarkId)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapCampaignBenchmark(data as BenchmarkRow);
}

export async function rejectCampaignBenchmark(
  benchmarkId: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .update({ status: "rejected" })
    .eq("id", benchmarkId);

  if (error) throw new Error(error.message);
}

export async function dismissNewBestFlag(
  benchmarkId: string,
  untilDate: string,
): Promise<void> {
  const { error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .update({ new_best_dismissed_until: untilDate })
    .eq("id", benchmarkId);

  if (error) throw new Error(error.message);
}
