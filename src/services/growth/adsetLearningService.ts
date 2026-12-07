import type {
  CampaignKpiConfig,
  CampaignKpiKey,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { mapAdsetKpiConfig } from "@/services/growth/learningMappers";
import type { AdsetKpiConfigRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function fetchAdsetKpiConfig(
  adAccountId: string,
  adsetId: string,
): Promise<CampaignKpiConfig | null> {
  const { data, error } = await supabase
    .from(DB.ADSET_KPI_CONFIG.TABLE)
    .select(DB.ADSET_KPI_CONFIG.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("adset_id", adsetId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAdsetKpiConfig(data as AdsetKpiConfigRow) : null;
}

export async function upsertAdsetKpiConfig(input: {
  adAccountId: string;
  campaignId: string;
  adsetId: string;
  primaryKpi: CampaignKpiKey;
  primaryDirection: KpiDirection;
  secondaryKpis: CampaignKpiKey[];
  minResults?: number;
  qualifiedCallSeconds?: number;
  lastGoalChangeAt?: string | null;
}): Promise<CampaignKpiConfig> {
  const { data, error } = await supabase
    .from(DB.ADSET_KPI_CONFIG.TABLE)
    .upsert(
      {
        ad_account_id: input.adAccountId,
        campaign_id: input.campaignId,
        adset_id: input.adsetId,
        primary_kpi: input.primaryKpi,
        primary_direction: input.primaryDirection,
        secondary_kpis: input.secondaryKpis,
        min_results: input.minResults ?? 10,
        qualified_call_seconds: input.qualifiedCallSeconds ?? 60,
        last_goal_change_at: input.lastGoalChangeAt ?? null,
      },
      { onConflict: "ad_account_id,adset_id" },
    )
    .select(DB.ADSET_KPI_CONFIG.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapAdsetKpiConfig(data as AdsetKpiConfigRow);
}
