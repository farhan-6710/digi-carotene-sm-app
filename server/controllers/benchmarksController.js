import { findBenchmarkProblem, toBenchmarkRow } from "../lib/results/benchmarkRow";
import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { isFilled } from "../lib/isFilled";
import { BENCHMARK_COLUMNS, BENCHMARKS, getCampaignId, isLevel, toBenchmark } from "../lib/results/learningLevels";
import { makeBenchmarkActive } from "../lib/results/makeBenchmarkActive";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

const NOT_VALID = { error: "The request is not valid." };

// Get every benchmark of one campaign or ad set, newest first
export async function getBenchmarks(req, res) {
  const { ad_account_id, level, item_id } = req.query;
  if (!isLevel(level) || !isFilled(item_id)) return res.status(400).json(NOT_VALID);

  const query = res.locals.supabase.from(BENCHMARKS).select(BENCHMARK_COLUMNS);
  query.match({ ad_account_id, level, item_id });
  const rows = await getAllRows(query.order("created_at", { ascending: false }).order("id"));
  res.json(rows.map(toBenchmark));
}

// Get the active benchmarks of all campaigns of an ad account, for the campaign list
export async function getActiveBenchmarks(req, res) {
  const query = res.locals.supabase.from(BENCHMARKS).select("campaign_id, values");
  query.match({ ad_account_id: req.query.ad_account_id, level: "campaign", status: "active" });
  res.json(await getAllRows(query.order("id")));
}

// Save a new benchmark. It waits for approval, unless someone who may approve it saves it: then it becomes active at once.
// The login decides that, never the browser. Answers with the status it got
export async function createBenchmark(req, res) {
  const { ad_account_id, level, item_id } = req.body;
  if (!isId(ad_account_id) || !isLevel(level) || !isFilled(item_id)) return res.status(400).json(NOT_VALID);
  const problem = findBenchmarkProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data: account } = await supabase
    .from("dc_growth_ad_accounts")
    .select("id")
    .eq("id", ad_account_id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });
  const campaign_id = await getCampaignId(supabase, level, ad_account_id, item_id);
  if (!campaign_id) return res.status(404).json({ error: "There are no daily numbers yet." });
  const canApprove = can(await getTeamMember(res.locals), "results.update");

  // Everyone's benchmark is first saved as waiting. So when the database refuses it, the active one is still there
  const { data: benchmark } = await supabase
    .from(BENCHMARKS)
    .insert({ ...toBenchmarkRow(req.body), ad_account_id, level, item_id, campaign_id, status: "pending" })
    .select("id, ad_account_id, level, item_id")
    .single()
    .throwOnError();
  if (!canApprove) return res.json({ status: "pending" });

  const failure = await makeBenchmarkActive(supabase, benchmark);
  if (failure) return res.status(409).json({ error: failure });
  res.json({ status: "active" });
}
