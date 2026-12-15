import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { CHAT_CONFIG } from "@/features/chat/constants/chatConfig";
import type { TaskMessage } from "@/features/tasks-management/types/types";
import type { ChatThreadProps, UseChatThreadOptions } from "@/features/chat/types/chatThread";
import { extractMentionedIds } from "@/features/chat/utils/mentionIds";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";

const NO_MENTIONS = { mentionedTeamMemberIds: [], mentionedClientIds: [] };

/** Draft, send, edit and delete for one chat thread (task chat or project chat). */
export function useChatThread({ api, chatParticipants, reload, setError }: UseChatThreadOptions) {
  const { teamMemberId, clientId } = useAuth();
  const [draft, setDraft] = useState("");
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<TaskMessage | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { run: runSend, isRunning: isSending } = useAsyncAction(setError);
  const { run: runDelete, isRunning: isDeleting } = useAsyncAction(setError);

  const cancelEdit = useCallback(() => {
    setEditingMessageId(null);
    setDraft("");
  }, []);

  const startReply = useCallback((message: TaskMessage) => {
    setEditingMessageId(null);
    setDraft("");
    setReplyingTo(message);
  }, []);

  const startEdit = useCallback((message: { id: string; body: string }) => {
    setPendingDeleteId(null);
    setReplyingTo(null);
    setEditingMessageId(message.id);
    setDraft(message.body);
  }, []);

  const sendMessage = useCallback(async () => {
    const body = draft.trim();
    if (!body || (!teamMemberId && !clientId)) return;
    const mentions = CHAT_CONFIG.rules.storeMentionsOnSend
      ? extractMentionedIds(
          body,
          chatParticipants.map((person) => ({ id: person.id, name: person.member_name, kind: person.kind })),
        )
      : NO_MENTIONS;

    await runSend(
      async () => {
        let successMessage: string | undefined;
        if (editingMessageId) {
          await api.update(editingMessageId, body, mentions);
          successMessage = "Message updated.";
          setEditingMessageId(null);
        } else {
          await api.create(
            body,
            mentions,
            { authorTeamMemberId: teamMemberId, authorClientId: teamMemberId ? null : clientId },
            replyingTo?.id ?? null,
          );
          setReplyingTo(null);
        }
        setDraft("");
        await reload();
        return successMessage;
      },
      { errorMessage: editingMessageId ? "Failed to update message." : "Failed to send message." },
    );
  }, [api, chatParticipants, clientId, draft, editingMessageId, reload, replyingTo, runSend, teamMemberId]);

  const requestDelete = useCallback(
    (messageId: string) => {
      if (editingMessageId === messageId) cancelEdit();
      setPendingDeleteId(messageId);
    },
    [cancelEdit, editingMessageId],
  );

  const confirmDelete = useCallback(async () => {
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
  }, [api, pendingDeleteId, reload, runDelete]);

  const onDeleteConfirmOpenChange = (open: boolean) => {
    if (!open && !isDeleting) setPendingDeleteId(null);
  };

  const threadProps: ChatThreadProps = {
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
    onDeleteConfirmOpenChange,
    onConfirmDelete: () => void confirmDelete(),
    isDeleting,
  };

  return { threadProps, startEdit };
}
