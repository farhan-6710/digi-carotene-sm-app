import { mapTaskMessageRow } from "@/features/tasks-management/utils/taskMessageDb";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const toComment = (row) => mapTaskMessageRow(row);

export async function fetchTaskComments(taskId) {
  const { data, error } = await supabase
    .from(DB.TASK_COMMENTS.TABLE)
    .select(DB.TASK_COMMENTS.SELECT)
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(toComment);
}

export async function createTaskComment(input) {
  const body = input.body.trim();
  if (!body) throw new Error("Comment cannot be empty.");

  const authorTeamMemberId = input.authorTeamMemberId?.trim() || null;
  const authorClientId = input.authorClientId?.trim() || null;
  if (Boolean(authorTeamMemberId) === Boolean(authorClientId)) {
    throw new Error("Comment needs exactly one author (teammate or client).");
  }

  const { data, error } = await supabase
    .from(DB.TASK_COMMENTS.TABLE)
    .insert({
      task_id: input.taskId,
      author_team_member_id: authorTeamMemberId,
      author_client_id: authorClientId,
      body,
      parent_comment_id: input.parentCommentId ?? null,
      mentioned_team_member_ids: input.mentionedTeamMemberIds ?? [],
      mentioned_client_ids: input.mentionedClientIds ?? [],
    })
    .select(DB.TASK_COMMENTS.SELECT)
    .single();

  if (error) throw error;
  return toComment(data);
}

/** Edit a comment's text; sets `edited_at` so it shows "edited". */
export async function updateTaskComment(commentId, body, mentions) {
  const nextBody = body.trim();
  if (!nextBody) throw new Error("Comment cannot be empty.");

  const patch = { body: nextBody, edited_at: new Date().toISOString() };
  if (mentions) {
    patch.mentioned_team_member_ids = mentions.mentionedTeamMemberIds;
    patch.mentioned_client_ids = mentions.mentionedClientIds;
  }

  const { data, error } = await supabase
    .from(DB.TASK_COMMENTS.TABLE)
    .update(patch)
    .eq("id", commentId)
    .select(DB.TASK_COMMENTS.SELECT)
    .single();

  if (error) throw error;
  return toComment(data);
}

/** Soft delete: the row and its text stay in the database but are never shown. */
export async function deleteTaskComment(commentId) {
  const { error } = await supabase
    .from(DB.TASK_COMMENTS.TABLE)
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", commentId);

  if (error) throw error;
}
