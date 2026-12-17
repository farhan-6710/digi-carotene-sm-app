import type { CampaignKpiConfig, LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import type { DefaultKpiSet } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import { mapKpiConfig } from "@/services/growth/learningMappers";
import type { KpiConfigRow } from "@/services/growth/learningRows";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

export async function fetchKpiConfig(
  level: LearningLevel,
  adAccountId: string,
  entityId: string,
): Promise<CampaignKpiConfig | null> {
  const { kpiConfig, idColumn } = LEARNING_TABLES[level];
  const { data, error } = await supabase
    .from(kpiConfig.TABLE)
    .select(kpiConfig.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq(idColumn, entityId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapKpiConfig(data as unknown as KpiConfigRow) : null;
}

/** Stores the starting KPIs. `campaignId` is the parent campaign when the level is an ad set. */
export async function createKpiConfig(
  level: LearningLevel,
  ids: { adAccountId: string; campaignId: string; entityId: string },
  kpis: DefaultKpiSet,
): Promise<CampaignKpiConfig> {
  const { kpiConfig, idColumn } = LEARNING_TABLES[level];
  const { data, error } = await supabase
    .from(kpiConfig.TABLE)
    .upsert(
      {
        ad_account_id: ids.adAccountId,
        campaign_id: ids.campaignId,
        [idColumn]: ids.entityId,
        primary_kpi: kpis.primaryKpi,
        primary_direction: kpis.primaryDirection,
        secondary_kpis: kpis.secondaryKpis,
        min_results: 10,
        qualified_call_seconds: 60,
        last_goal_change_at: null,
      },
      { onConflict: `ad_account_id,${idColumn}` },
    )
    .select(kpiConfig.SELECT)
    .single();

  if (error) throw new Error(error.message);
  return mapKpiConfig(data as unknown as KpiConfigRow);
}
