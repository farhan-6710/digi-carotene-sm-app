import { getAllRows } from "../lib/getAllRows";
import { ADSET_DAYS, CAMPAIGN_DAYS, getDays } from "../lib/growthDays";
import { isDate } from "../lib/isDate";
import { getSpendNeighbors } from "../lib/spendNeighbors";

// Get the days of all campaigns of an ad account, oldest first. ?from= and ?to= are days, and both are included
export async function getCampaigns(req, res) {
  const { ad_account_id, from, to } = req.query;
  if ((from !== undefined && !isDate(from)) || (to !== undefined && !isDate(to))) {
    return res.status(400).json({ error: "Pick a valid period." });
  }

  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("growth_ad_accounts")
    .select("id")
    .eq("id", ad_account_id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });

  res.json(await getDays(supabase, CAMPAIGN_DAYS, { ad_account_id }, { from, to }));
}

// Get everything on the page of one campaign: its days (newest first), its ad sets with their days,
// and the campaigns before and after it. A campaign without days of its own still opens when its ad sets have some
export async function getCampaign(req, res) {
  const { supabase } = res.locals;
  const { ad_account_id } = req.query;
  const filters = { ad_account_id, campaign_id: req.params.campaignId };

  const [campaign_days, adsets, adset_days, neighbors] = await Promise.all([
    getDays(supabase, CAMPAIGN_DAYS, filters, { newestFirst: true }),
    getAllRows(supabase.from("growth_ad_adsets").select("adset_id, adset_name, status").match(filters).order("id")),
    getDays(supabase, ADSET_DAYS, filters),
    getSpendNeighbors(supabase, {
      table: CAMPAIGN_DAYS.table,
      idColumn: "campaign_id",
      id: req.params.campaignId,
      filters: { ad_account_id },
    }),
  ]);
  if (!campaign_days.length && !adset_days.length) return res.status(404).json({ error: "Campaign not found." });
  res.json({ campaign_days, adsets, adset_days, ...neighbors });
}

// Get only the days of one campaign, newest first. Empty when there are none
export async function getCampaignDays(req, res) {
  const filters = { ad_account_id: req.query.ad_account_id, campaign_id: req.params.campaignId };
  res.json(await getDays(res.locals.supabase, CAMPAIGN_DAYS, filters, { newestFirst: true }));
}
