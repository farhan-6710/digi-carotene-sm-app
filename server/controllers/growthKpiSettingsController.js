import { isId } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { getCampaignId, isLevel, KPI_COLUMNS, KPI_NAMES, LEVELS } from "../lib/learningLevels";

// Save the first KPI settings of a campaign or ad set, and answer with the ones that are saved.
// Settings that exist already are never changed, also when two people open the tab at the same time
export async function createKpiSettings(req, res) {
  const { ad_account_id, level, item_id, primary_kpi, primary_direction, secondary_kpis } = req.body;
  const isValid =
    isId(ad_account_id) &&
    isLevel(level) &&
    isFilled(item_id) &&
    KPI_NAMES.includes(primary_kpi) &&
    ["lower", "higher"].includes(primary_direction) &&
    Array.isArray(secondary_kpis) &&
    secondary_kpis.every((name) => KPI_NAMES.includes(name));
  if (!isValid) return res.status(400).json({ error: "The KPI settings are not valid." });

  const { supabase } = res.locals;
  const { idColumn, kpiTable } = LEVELS[level];
  const campaign_id = await getCampaignId(supabase, level, ad_account_id, item_id);
  if (!campaign_id) return res.status(404).json({ error: "There are no daily numbers yet." });

  await supabase
    .from(kpiTable)
    .upsert(
      { ad_account_id, campaign_id, [idColumn]: item_id, primary_kpi, primary_direction, secondary_kpis },
      { onConflict: `ad_account_id,${idColumn}`, ignoreDuplicates: true },
    )
    .throwOnError();
  const { data } = await supabase
    .from(kpiTable)
    .select(KPI_COLUMNS)
    .match({ ad_account_id, [idColumn]: item_id })
    .single()
    .throwOnError();
  res.json(data);
}
