import { getTeamMember, isAdminOrManager } from "../lib/getTeamMember";
import { isLevel, LEVELS } from "../lib/learningLevels";
import { makeBenchmarkActive } from "../lib/makeBenchmarkActive";

const DISMISS_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const NOT_VALID = { error: "The request is not valid." };
const NOT_ALLOWED = { error: "Only an admin or a manager can do that." };
const NOT_FOUND = { error: "Benchmark not found." };
const NOT_WAITING = { error: "This benchmark is no longer waiting for approval." };

// Approve or reject a benchmark that waits: { level, status: "active" } or { level, status: "rejected" }
export async function updateBenchmarkStatus(req, res) {
  const { level, status } = req.body;
  if (!isLevel(level) || !["active", "rejected"].includes(status)) return res.status(400).json(NOT_VALID);
  if (!isAdminOrManager(await getTeamMember(res.locals))) return res.status(403).json(NOT_ALLOWED);

  const { supabase, userId } = res.locals;
  const { idColumn, benchmarksTable } = LEVELS[level];
  const { data: benchmark } = await supabase
    .from(benchmarksTable)
    .select(`id, status, ad_account_id, ${idColumn}`)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!benchmark) return res.status(404).json(NOT_FOUND);
  if (benchmark.status !== "pending") return res.status(409).json(NOT_WAITING);

  if (status === "active") {
    const failure = await makeBenchmarkActive(supabase, level, benchmark, userId);
    if (failure) return res.status(409).json({ error: failure });
    return res.json({ status });
  }

  // Someone else may have reviewed it a moment ago, so only a waiting one is rejected
  const rejected = supabase.from(benchmarksTable).update({ status }).match({ id: benchmark.id, status: "pending" });
  const { data } = await rejected.select("id").throwOnError();
  if (!data.length) return res.status(409).json(NOT_WAITING);
  res.json({ status });
}

// Hide "New best" of the active benchmark for 14 days, counted in UTC
export async function dismissNewBest(req, res) {
  const { level } = req.body;
  if (!isLevel(level)) return res.status(400).json(NOT_VALID);
  if (!isAdminOrManager(await getTeamMember(res.locals))) return res.status(403).json(NOT_ALLOWED);

  const until = new Date(Date.now() + DISMISS_DAYS * DAY_MS).toISOString().slice(0, 10);
  const { data } = await res.locals.supabase
    .from(LEVELS[level].benchmarksTable)
    .update({ new_best_dismissed_until: until })
    .match({ id: req.params.id, status: "active" })
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
