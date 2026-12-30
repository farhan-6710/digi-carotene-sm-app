import { isIdList } from "../lib/checkId";
import { dateInIndia, timeInIndia } from "../lib/indiaTime";
import { isPostStatus, POST_COLUMNS, POST_NOT_FOUND, toPost } from "../lib/postColumns";
import { toGroups } from "../lib/toGroups";

const PICK_A_STATUS = { error: "Pick a status from the list." };
const NONE_CHANGED = { error: "These posts already have this status, or they are gone." };

// A post that is posted gets the date and time in India now, any other status clears them
function toStatusColumns(status) {
  const isPosted = status === "posted";
  return { status, posted_date: isPosted ? dateInIndia() : null, posted_time: isPosted ? timeInIndia() : null };
}

// Change only the status
export async function updatePostStatus(req, res) {
  const { status } = req.body;
  if (!isPostStatus(status)) return res.status(400).json(PICK_A_STATUS);

  const { data } = await res.locals.supabase
    .from("dc_posts")
    .update(toStatusColumns(status))
    .eq("id", req.params.id)
    .select(POST_COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json(toPost(data));
}

// Change the status of several posts: { ids, status }. Answers how many changed. Row level security skips the posts
// that are not allowed. Those that have the status already are skipped too, so a posted post keeps its posted date
export async function updatePostStatuses(req, res) {
  const { ids, status } = req.body;
  if (!isIdList(ids) || !ids.length) return res.status(400).json({ error: "Select at least one post." });
  if (!isPostStatus(status)) return res.status(400).json(PICK_A_STATUS);

  const columns = toStatusColumns(status);
  let changed = 0;
  for (const group of toGroups(ids)) {
    const { data } = await res.locals.supabase
      .from("dc_posts")
      .update(columns)
      .in("id", group)
      .neq("status", status)
      .select("id")
      .throwOnError();
    changed += data.length;
  }
  if (changed === 0) return res.status(404).json(NONE_CHANGED);
  res.json({ changed });
}
