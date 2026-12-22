/**
 * Group comments into threads (one level of replies). Deleted replies and deleted
 * comments without replies are dropped; a deleted comment that has replies stays as a marker.
 */
export function groupCommentThreads(messages) {
  const ids = new Set(messages.map((message) => message.id));
  const isReply = (message) => message.parent_comment_id !== null && ids.has(message.parent_comment_id);

  const repliesByParent = new Map();
  for (const message of messages) {
    if (!isReply(message) || message.deleted_at) continue;
    const parentId = message.parent_comment_id;
    repliesByParent.set(parentId, [...(repliesByParent.get(parentId) ?? []), message]);
  }

  return messages
    .filter((message) => !isReply(message))
    .map((root) => ({ root, replies: repliesByParent.get(root.id) ?? [], isDeleted: Boolean(root.deleted_at) }))
    .filter((thread) => !thread.isDeleted || thread.replies.length > 0);
}
