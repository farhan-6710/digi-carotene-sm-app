import { useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useAsyncAction } from "@/hooks/shared/useAsyncAction";
import { extractMentionedIds } from "@/utils/chat/mentionIds";

// Draft, send, edit and delete for the chat of a task or a project. `api` holds create, update and remove
export function useChatThread({ api, chatParticipants, reload, setError }) {
  const { teamMemberId, clientId } = useAuth();
  const [draft, setDraft] = useState("");
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const { run: runSend, isRunning: isSending } = useAsyncAction(setError);
  const { run: runDelete, isRunning: isDeleting } = useAsyncAction(setError);

  const cancelEdit = () => {
    setEditingMessageId(null);
    setDraft("");
  };

  const startReply = (message) => {
    setEditingMessageId(null);
    setDraft("");
    setReplyingTo(message);
  };

  const startEdit = (message) => {
    setPendingDeleteId(null);
    setReplyingTo(null);
    setEditingMessageId(message.id);
    setDraft(message.body);
  };

  // Send the draft as a new message, or save it when a message is being edited. A failed one keeps the draft
  const sendMessage = async () => {
    const body = draft.trim();
    if (!body || (!teamMemberId && !clientId)) return;
    const people = chatParticipants.map(({ id, member_name, kind }) => ({ id, name: member_name, kind }));
    const mentions = extractMentionedIds(body, people);

    await runSend(
      async () => {
        if (editingMessageId) {
          await api.update(editingMessageId, body, mentions);
          setEditingMessageId(null);
        } else {
          await api.create(body, mentions, replyingTo?.id ?? null);
          setReplyingTo(null);
        }
        setDraft("");
        await reload();
        return editingMessageId ? "Message updated." : undefined;
      },
      { errorMessage: editingMessageId ? "Failed to update message." : "Failed to send message." },
    );
  };

  const requestDelete = (messageId) => {
    if (editingMessageId === messageId) cancelEdit();
    setPendingDeleteId(messageId);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    await runDelete(
      async () => {
        await api.remove(pendingDeleteId);
        setPendingDeleteId(null);
        await reload();
        return "Message deleted.";
      },
      { errorMessage: "Failed to delete message." },
    );
  };

  const threadProps = {
    draft,
    onDraftChange: setDraft,
    onSend: () => void sendMessage(),
    isSending,
    editingMessageId,
    onReplyMessage: api.supportsReplies ? startReply : undefined,
    replyingTo,
    onCancelReply: () => setReplyingTo(null),
    onEditMessage: startEdit,
    onCancelEdit: cancelEdit,
    onDeleteMessage: requestDelete,
    deleteConfirmOpen: Boolean(pendingDeleteId),
    onDeleteConfirmOpenChange: (open) => {
      if (!open && !isDeleting) setPendingDeleteId(null);
    },
    onConfirmDelete: () => void confirmDelete(),
    isDeleting,
  };

  return { threadProps };
}
