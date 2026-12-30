import { emailTeam, sendInBackground } from "./emailTeam";

// Who was told about which comment, so a name that is taken out and added again sends no second email.
// In memory, because there is one server
const toldPeople = new Set();

// True when this person was not told about this comment yet, and then remember it
function isFirstEmail(commentId, memberId) {
  const key = `${commentId} ${memberId}`;
  if (toldPeople.has(key)) return false;
  toldPeople.add(key);
  return true;
}

// Who a comment mentions, who wrote it and on which task. Read it before a change, to know who is new after it.
// Null when there are no emails, and after an error, which is only logged, because the change itself can still be saved
export async function getMentions(supabase, commentId) {
  if (!process.env.RESEND_API_KEY) return null;
  const { data, error } = await supabase
    .from("dc_task_comments")
    .select("task_id, author_team_member_id, mentioned_team_member_ids")
    .eq("id", commentId)
    .maybeSingle();
  if (error) console.error(`The mentions of a comment could not be read: ${error.message}`);
  return data;
}

// Email who is mentioned in a comment, and the author of the comment it answers. Someone who is both gets only the
// first one. A mentioned person may not be allowed to see the task, so the emails have its key and never any text
export function emailAboutComment(locals, { commentId, task_id, mentioned_team_member_ids, repliedToId = null }) {
  sendInBackground(async () => {
    const newIds = mentioned_team_member_ids.filter((memberId) => isFirstEmail(commentId, memberId));
    const authorIds = repliedToId && isFirstEmail(commentId, repliedToId) ? [repliedToId] : [];
    if (!newIds.length && !authorIds.length) return;
    const { data: task } = await locals.supabase.from("dc_tasks").select("key").eq("id", task_id).single().throwOnError();
    const email = { locals, permission: "tasks.read", path: `/team-portal/tasks/${task_id}#comments` };
    await emailTeam({ ...email, memberIds: newIds, words: `mentioned you in a comment on ${task.key}` });
    await emailTeam({ ...email, memberIds: authorIds, words: `replied to your comment on ${task.key}` });
  });
}

// Email the people that a changed comment mentions and did not mention before
export function emailNewMentions(locals, commentId, before, mentionedIds = []) {
  if (!before) return;
  const { task_id, author_team_member_id, mentioned_team_member_ids: oldIds = [] } = before;
  const newIds = mentionedIds.filter((id) => !oldIds.includes(id) && id !== author_team_member_id);
  emailAboutComment(locals, { commentId, task_id, mentioned_team_member_ids: newIds });
}
