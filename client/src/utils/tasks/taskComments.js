const MAX_UNREAD_SHOWN = 99;

// Comments that were typed but not sent, by reader and task. They are kept until the page is loaded again, so a comment is
// still there after the task was closed or its form was opened
const drafts = new Map();
export const getCommentDraft = (key) => drafts.get(key) ?? "";
export const keepCommentDraft = (key, text) => void drafts.set(key, text);

// The number of unread comments on a task: "3", or "99+"
export const formatUnreadCount = (count) => (count > MAX_UNREAD_SHOWN ? `${MAX_UNREAD_SHOWN}+` : String(count));

// The people a comment on this task can mention, by name: who raised it, does it or follows it, its project manager
// and the admins. Each person once
export function getCommentPeople(task, admins) {
  const people = [
    task.created_by,
    ...task.assignees.map((assignee) => assignee.team_member),
    ...task.followers,
    task.projects?.manager,
    ...admins,
  ].filter(Boolean);
  const byId = new Map(people.map(({ id, member_name }) => [id, { id, member_name }]));
  return [...byId.values()].toSorted((a, b) => a.member_name.localeCompare(b.member_name));
}

// Group comments into threads (one level of replies). Deleted replies and deleted comments without replies are
// dropped; a deleted comment that has replies stays as a marker
export function groupCommentThreads(comments) {
  const ids = new Set(comments.map((comment) => comment.id));
  const isReply = (comment) => ids.has(comment.parent_comment_id);
  const getReplies = (root) => comments.filter((comment) => comment.parent_comment_id === root.id && !comment.deleted_at);

  return comments
    .filter((comment) => !isReply(comment))
    .map((root) => ({ root, replies: getReplies(root), isDeleted: Boolean(root.deleted_at) }))
    .filter((thread) => !thread.isDeleted || thread.replies.length > 0);
}
