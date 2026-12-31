import { CAMPAIGN_DAYS, getDays } from "../lib/results/resultsDays";
import { getSavedLearning } from "../lib/results/savedLearning";
import { findAdProblem, matches, MAX_RESULTS, text, withAdAccount } from "./toolValues";
import { getDayTotals, getRecentDays } from "./totals";

// Every tool gets the caller's Supabase client, the start of links, and what Gemini asks for.
// The names in the answers are fixed: Gemini knows them from the tool texts and from older answers in a chat

// The campaigns of an ad account with their totals, the most expensive first
export async function listCampaigns({ supabase, paths }, args) {
  const adAccountId = text(args, "ad_account_id");
  if (!adAccountId) return { error: "ad_account_id is required." };
  const from = text(args, "from");
  const to = text(args, "to");
  const problem = findAdProblem({ adAccountId, from, to });
  if (problem) return { error: problem };

  const account = supabase.from("dc_growth_ad_accounts").select("id").eq("id", adAccountId);
  const { data } = await account.maybeSingle().throwOnError();
  if (!data) return { error: "Ad account not found." };

  const days = await getDays(supabase, CAMPAIGN_DAYS, { ad_account_id: adAccountId }, { from, to });
  const daysByCampaign = Map.groupBy(days, (day) => day.campaign_id);
  const query = text(args, "query");
  const campaigns = [...daysByCampaign]
    .filter(([, [first]]) => matches(first.campaign_name ?? "", query))
    .map(([campaignId, campaignDays]) => ({
      campaignId,
      name: campaignDays[0].campaign_name,
      status: campaignDays[0].status,
      objective: campaignDays[0].objective,
      ...getDayTotals(campaignDays),
      link: withAdAccount(`${paths.adsPath}/${campaignId}`, adAccountId),
      learningLink: withAdAccount(`${paths.adsPath}/${campaignId}/learning`, adAccountId),
    }))
    .sort((a, b) => b.spend - a.spend)
    .slice(0, MAX_RESULTS);

  return { campaigns, total: daysByCampaign.size };
}

// The totals and the newest days of one campaign
export async function getCampaignPerformance({ supabase, paths }, args) {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) return { error: "ad_account_id and campaign_id are required." };
  const from = text(args, "from");
  const to = text(args, "to");
  const problem = findAdProblem({ adAccountId, from, to });
  if (problem) return { error: problem };

  const filters = { ad_account_id: adAccountId, campaign_id: campaignId };
  const days = await getDays(supabase, CAMPAIGN_DAYS, filters, { from, to, newestFirst: true });
  if (!days.length) {
    return { campaignId, totals: null, message: "No synced daily metrics for this campaign in that range." };
  }
  return {
    campaignId,
    name: days[0].campaign_name,
    status: days[0].status,
    objective: days[0].objective,
    from: from ?? null,
    to: to ?? null,
    totals: getDayTotals(days),
    recentDays: getRecentDays(days),
    link: withAdAccount(`${paths.adsPath}/${campaignId}`, adAccountId),
  };
}

// What a campaign is judged by: its active benchmark
export async function getCampaignBenchmark({ supabase, paths }, args) {
  const adAccountId = text(args, "ad_account_id");
  const campaignId = text(args, "campaign_id");
  if (!adAccountId || !campaignId) return { error: "ad_account_id and campaign_id are required." };
  const problem = findAdProblem({ adAccountId });
  if (problem) return { error: problem };

  const item = { ad_account_id: adAccountId, level: "campaign", item_id: campaignId };
  const { active_benchmark } = await getSavedLearning(supabase, item);
  return {
    campaignId,
    benchmark: active_benchmark && {
      mode: active_benchmark.mode,
      status: active_benchmark.status,
      values: active_benchmark.values,
      bestWindows: active_benchmark.best_windows,
      reason: active_benchmark.reason,
      createdAt: active_benchmark.created_at,
    },
    learningLink: withAdAccount(`${paths.adsPath}/${campaignId}/learning`, adAccountId),
  };
}
