import { mapKpiConfig } from "@/services/growth/learningMappers";
import { LEARNING_TABLES } from "@/services/growth/learningTables";
import { supabase } from "@/services/supabaseClient";

export async function fetchKpiConfig(level, adAccountId, entityId) {
  const { kpiConfig, idColumn } = LEARNING_TABLES[level];
  const { data, error } = await supabase
    .from(kpiConfig.TABLE)
    .select(kpiConfig.SELECT)
    .eq("ad_account_id", adAccountId)
    .eq(idColumn, entityId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapKpiConfig(data) : null;
}

/** Stores the starting KPIs. `campaignId` is the parent campaign when the level is an ad set. */
export async function createKpiConfig(level, ids, kpis) {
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
  return mapKpiConfig(data);
}
