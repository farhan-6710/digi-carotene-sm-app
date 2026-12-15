import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import { useTaskChatMentions } from "@/features/tasks-management/hooks/useTaskChatMentions";
import { useTaskKeyInfo } from "@/features/tasks-management/hooks/useTaskKeyInfo";
import type { TaskChatProps } from "@/features/tasks-management/types/taskChat";
import { groupCommentThreads } from "@/features/tasks-management/utils/taskCommentThreads";
import { keysInThreads } from "@/features/tasks-management/utils/taskKeyUtils";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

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
  scrollToCommentId = null,
}: TaskChatProps) {
  const { teamRole } = useAuth();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isEditing = Boolean(editingMessageId);

  const threads = useMemo(() => groupCommentThreads(messages), [messages]);
  const isClientPortal = Boolean(currentClientId);
  // Task-key chips are a team-portal link; clients see plain text.
  const keyInfo = useTaskKeyInfo(isClientPortal ? [] : keysInThreads(threads));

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

  const scrolledToUnread = useRef(false);
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const target = scrollToCommentId && !scrolledToUnread.current ? el.querySelector<HTMLElement>(`[data-comment-id="${scrollToCommentId}"]`) : null;
    if (target) scrolledToUnread.current = true;
    el.scrollTop = target ? target.offsetTop - el.offsetTop : el.scrollHeight;
  }, [messages, scrollToCommentId]);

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
    isClientPortal,
    threads,
    keyInfo: isClientPortal ? undefined : keyInfo,
    canModerate: !isClientPortal && isAdminOrManagerRole(teamRole),
    mentions,
    participantNames,
    subtaskTitles,
    handleKeyDown,
    currentClientId,
  };
}
