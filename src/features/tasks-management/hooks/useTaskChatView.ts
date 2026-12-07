import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";

import { useTaskChatMentions } from "@/features/tasks-management/hooks/useTaskChatMentions";
import type { TaskChatProps } from "@/features/tasks-management/types/taskChat";

/** Scroll, edit-focus, mentions and composer keyboard wiring for TaskChat. */
export function useTaskChatView({
  messages,
  currentTeamMemberId,
  currentClientId = null,
  chatParticipants,
  subtasks = [],
  enableSubtaskMentions = true,
  draft,
  onDraftChange,
  onSend,
  editingMessageId = null,
  onCancelEdit,
}: TaskChatProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isEditing = Boolean(editingMessageId);

  const mentions = useTaskChatMentions({
    draft,
    onDraftChange,
    chatParticipants,
    subtasks,
    currentTeamMemberId,
    currentClientId,
    enableSubtaskMentions,
    textareaRef,
  });

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!isEditing) return;
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [isEditing, editingMessageId]);

  const participantNames = useMemo(
    () => chatParticipants.map((member) => member.member_name),
    [chatParticipants],
  );
  const subtaskTitles = useMemo(
    () => subtasks.map((subtask) => subtask.title),
    [subtasks],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentions.handlePickerKeyDown(event)) return;
    if (event.key === "Escape" && isEditing && onCancelEdit) {
      event.preventDefault();
      onCancelEdit();
      return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return {
    textareaRef,
    messagesContainerRef,
    isEditing,
    isClientPortal: Boolean(currentClientId),
    mentions,
    participantNames,
    subtaskTitles,
    handleKeyDown,
    currentClientId,
  };
}
