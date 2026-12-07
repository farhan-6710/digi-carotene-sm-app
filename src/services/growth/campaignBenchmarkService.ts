import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { mapCampaignBenchmark } from "@/services/growth/learningMappers";
import type { BenchmarkRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function fetchActiveBenchmark(
  adAccountId: string,
  campaignId: string,
): Promise<CampaignBenchmark | null> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .eq("status", "active")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapCampaignBenchmark(data as BenchmarkRow) : null;
}

export async function fetchPendingBenchmark(
  adAccountId: string,
  campaignId: string,
): Promise<CampaignBenchmark | null> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapCampaignBenchmark(data as BenchmarkRow) : null;
}

export async function fetchBenchmarkHistory(
  adAccountId: string,
  campaignId: string,
): Promise<CampaignBenchmark[]> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as BenchmarkRow[]).map(mapCampaignBenchmark);
}

export async function fetchActiveBenchmarksForAccount(
  adAccountId: string,
): Promise<CampaignBenchmark[]> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_BENCHMARKS.TABLE)
    .select(DB.CAMPAIGN_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("status", "active");

  if (error) throw new Error(error.message);
  return ((data ?? []) as BenchmarkRow[]).map(mapCampaignBenchmark);
}
