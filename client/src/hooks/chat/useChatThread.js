import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { extractMentionedIds } from "@/utils/chat/mentionIds";
import { showToast } from "@/utils/shared/showToast";

// Draft, send, edit and delete for the chat of a task or a project. Returns the props of TaskChat for it.
// createMessage(data, parentId), updateMessage(id, data) and deleteMessage(id) call the API. reload loads the messages.
// firstDraft: a comment that was typed before but not sent. setError: for a screen that also shows a failure above the chat
export function useChatThread({
  createMessage, updateMessage, deleteMessage, canReply = false, chatParticipants, reload, setError, firstDraft = "",
}) {
  const [draft, setDraft] = useState(firstDraft);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  // True from the click until the answer. isPending comes too late to stop the second click of a double-click
  const isBusy = useRef(false);
  const finish = () => {
    isBusy.current = false;
  };

  function showError(error) {
    setError?.(error.message);
    showToast("error", error.message);
  }

  // Save the draft as a new message, or as the new text of the message that is being edited. A failure keeps the draft
  const sendMutation = useMutation({
    mutationFn: ({ messageId, parentId, data }) =>
      messageId ? updateMessage(messageId, data) : createMessage(data, parentId),
    onMutate: () => setError?.(null),
    onSuccess: async (_answer, { messageId }) => {
      setEditingMessageId(null);
      setReplyingTo(null);
      setDraft("");
      await reload();
      if (messageId) showToast("success", "Message updated.");
    },
    onError: showError,
    onSettled: finish,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMessage,
    onMutate: () => setError?.(null),
    onSuccess: async () => {
      setPendingDeleteId(null);
      await reload();
      showToast("success", "Message deleted.");
    },
    onError: showError,
    onSettled: finish,
  });

  function sendMessage() {
    const body = draft.trim();
    if (!body || isBusy.current) return;
    isBusy.current = true;
    const people = chatParticipants.map(({ id, member_name, kind }) => ({ id, name: member_name, kind }));
    const { mentionedTeamMemberIds, mentionedClientIds } = extractMentionedIds(body, people);
    sendMutation.mutate({
      messageId: editingMessageId,
      parentId: replyingTo?.id ?? null,
      data: { body, mentioned_team_member_ids: mentionedTeamMemberIds, mentioned_client_ids: mentionedClientIds },
    });
  }

  function confirmDelete() {
    if (isBusy.current) return;
    isBusy.current = true;
    deleteMutation.mutate(pendingDeleteId);
  }

  function cancelEdit() {
    setEditingMessageId(null);
    setDraft("");
  }

  function startReply(message) {
    cancelEdit();
    setReplyingTo(message);
  }

  function startEdit(message) {
    setPendingDeleteId(null);
    setReplyingTo(null);
    setEditingMessageId(message.id);
    setDraft(message.body);
  }

  function requestDelete(messageId) {
    if (editingMessageId === messageId) cancelEdit();
    setPendingDeleteId(messageId);
  }

  return {
    draft,
    onDraftChange: setDraft,
    onSend: sendMessage,
    isSending: sendMutation.isPending,
    editingMessageId,
    onReplyMessage: canReply ? startReply : undefined,
    replyingTo,
    onCancelReply: () => setReplyingTo(null),
    onEditMessage: startEdit,
    onCancelEdit: cancelEdit,
    onDeleteMessage: requestDelete,
    deleteConfirmOpen: Boolean(pendingDeleteId),
    onDeleteConfirmOpenChange: (open) => {
      if (!open && !deleteMutation.isPending) setPendingDeleteId(null);
    },
    onConfirmDelete: confirmDelete,
    isDeleting: deleteMutation.isPending,
  };
}
