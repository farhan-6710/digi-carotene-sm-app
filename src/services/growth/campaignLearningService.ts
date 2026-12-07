import type {
  CampaignKpiConfig,
  CampaignKpiKey,
  KpiDirection,
} from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";
import { mapCampaignKpiConfig } from "@/services/growth/learningMappers";
import type { KpiConfigRow } from "@/services/growth/learningRows";
import { supabase } from "@/services/supabaseClient";

export async function fetchCampaignKpiConfig(
  adAccountId: string,
  campaignId: string,
): Promise<CampaignKpiConfig | null> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_KPI_CONFIG.TABLE)
    .select(DB.CAMPAIGN_KPI_CONFIG.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq("campaign_id", campaignId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapCampaignKpiConfig(data as KpiConfigRow) : null;
}

export async function upsertCampaignKpiConfig(input: {
  adAccountId: string;
  campaignId: string;
  primaryKpi: CampaignKpiKey;
  primaryDirection: KpiDirection;
  secondaryKpis: CampaignKpiKey[];
  minResults?: number;
  qualifiedCallSeconds?: number;
  lastGoalChangeAt?: string | null;
}): Promise<CampaignKpiConfig> {
  const { data, error } = await supabase
    .from(DB.CAMPAIGN_KPI_CONFIG.TABLE)
    .upsert(
      {
        ad_account_id: input.adAccountId,
        campaign_id: input.campaignId,
        primary_kpi: input.primaryKpi,
        primary_direction: input.primaryDirection,
        secondary_kpis: input.secondaryKpis,
        min_results: input.minResults ?? 10,
        qualified_call_seconds: input.qualifiedCallSeconds ?? 60,
        last_goal_change_at: input.lastGoalChangeAt ?? null,
      },
      { onConflict: "ad_account_id,campaign_id" },
    )
    .select(DB.CAMPAIGN_KPI_CONFIG.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapCampaignKpiConfig(data as KpiConfigRow);
}

export async function touchAdAccountLastSynced(
  adAccountId: string,
  syncedAt: string = new Date().toISOString(),
): Promise<void> {
  const { error } = await supabase
    .from(DB.GROWTH_AD_ACCOUNTS.TABLE)
    .update({ last_synced_at: syncedAt })
    .eq("id", adAccountId);

  if (error) throw new Error(error.message);
}
