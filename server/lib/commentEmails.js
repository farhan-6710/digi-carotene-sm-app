import { emailTeam, sendInBackground } from "./emailTeam";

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
export function emailAboutComment(locals, taskId, mentionedIds, repliedToId = null) {
  const authorIds = repliedToId && !mentionedIds.includes(repliedToId) ? [repliedToId] : [];
  if (!mentionedIds.length && !authorIds.length) return;
  sendInBackground(async () => {
    const { data: task } = await locals.supabase.from("dc_tasks").select("key").eq("id", taskId).single().throwOnError();
    const email = { locals, permission: "tasks.read", path: `/team-portal/tasks/${taskId}#comments` };
    await emailTeam({ ...email, memberIds: mentionedIds, words: `mentioned you in a comment on ${task.key}` });
    await emailTeam({ ...email, memberIds: authorIds, words: `replied to your comment on ${task.key}` });
  });
}

// Email the people that a changed comment mentions and did not mention before
export function emailNewMentions(locals, before, mentionedIds = []) {
  if (!before) return;
  const { task_id, author_team_member_id, mentioned_team_member_ids: oldIds = [] } = before;
  const newIds = mentionedIds.filter((id) => !oldIds.includes(id) && id !== author_team_member_id);
  emailAboutComment(locals, task_id, newIds);
}
