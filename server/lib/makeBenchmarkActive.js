import { LEVELS } from "./learningLevels";

const DUPLICATE = "23505";
const RETIRE_FAILED =
  "The old benchmark could not be retired, so it is still active. The new one is waiting: approve it to try again.";
const ACTIVATE_FAILED = "The new benchmark could not be made active. It is still waiting: approve it to try again.";
const OLD_IS_RETIRED = "The old one is already retired, so there is no active benchmark now.";
const SOMEONE_WAS_FIRST = "Someone else activated another benchmark at the same moment. This one is still waiting.";
const NOT_WAITING = "This benchmark is no longer waiting for approval.";

const logError = (error) => console.error(`Database error ${error.code}: ${error.message}`);

// Make a waiting benchmark the active one. A campaign or ad set can have only one, so the old one is retired first.
// Returns null when it worked, or the text that says what went wrong and what is active now
export async function makeBenchmarkActive(supabase, level, benchmark, userId) {
  const { idColumn, benchmarksTable } = LEVELS[level];
  const now = new Date().toISOString();

  // Not this benchmark itself: someone else may have approved it a moment ago
  const { data: retired, error: retireError } = await supabase
    .from(benchmarksTable)
    .update({ status: "superseded", superseded_at: now })
    .match({ ad_account_id: benchmark.ad_account_id, [idColumn]: benchmark[idColumn], status: "active" })
    .neq("id", benchmark.id)
    .select("id");
  if (retireError) {
    logError(retireError);
    return RETIRE_FAILED;
  }

  const { data: activated, error } = await supabase
    .from(benchmarksTable)
    .update({ status: "active", approved_by: userId, approved_at: now })
    .match({ id: benchmark.id, status: "pending" })
    .select("id");
  if (activated?.length) return null;

  if (error) logError(error);
  if (error?.code === DUPLICATE) return SOMEONE_WAS_FIRST;
  const failure = error ? ACTIVATE_FAILED : NOT_WAITING;
  return retired.length ? `${failure} ${OLD_IS_RETIRED}` : failure;
}
