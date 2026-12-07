import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { mapAdsetBenchmark } from "@/services/growth/learningMappers";
import type { AdsetBenchmarkRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function fetchActiveAdsetBenchmark(
  adAccountId: string,
  adsetId: string,
): Promise<CampaignBenchmark | null> {
  const { data, error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .eq("status", "active")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAdsetBenchmark(data as AdsetBenchmarkRow) : null;
}

export async function fetchPendingAdsetBenchmark(
  adAccountId: string,
  adsetId: string,
): Promise<CampaignBenchmark | null> {
  const { data, error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAdsetBenchmark(data as AdsetBenchmarkRow) : null;
}

export async function fetchAdsetBenchmarkHistory(
  adAccountId: string,
  adsetId: string,
): Promise<CampaignBenchmark[]> {
  const { data, error } = await supabase
    .from(DB.ADSET_BENCHMARKS.TABLE)
    .select(DB.ADSET_BENCHMARKS.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as AdsetBenchmarkRow[]).map(mapAdsetBenchmark);
}
