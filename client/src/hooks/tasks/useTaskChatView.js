import { useEffect, useMemo, useRef } from "react";

import { useAuth } from "@/hooks/auth/useAuth";

import { useTaskChatMentions } from "@/hooks/tasks/useTaskChatMentions";
import { useTaskKeyInfo } from "@/hooks/tasks/useTaskKeyInfo";
import { groupCommentThreads } from "@/utils/tasks/taskCommentThreads";
import { keysInThreads } from "@/utils/tasks/taskKeyUtils";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// Scroll, edit-focus, mentions and composer keyboard wiring for TaskChat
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
  replyingTo = null,
  onCancelEdit,
  scrollToCommentId = null,
  canDeleteOthers,
}) {
  const { teamRole } = useAuth();
  const textareaRef = useRef(null);
  const messagesContainerRef = useRef(null);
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
  const isAtEnd = useRef(false);
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const target = scrollToCommentId && !scrolledToUnread.current ? el.querySelector(`[data-comment-id="${scrollToCommentId}"]`) : null;
    if (target) scrolledToUnread.current = true;
    isAtEnd.current = !target;
    el.scrollTop = target ? target.offsetTop - el.offsetTop : el.scrollHeight;
  }, [messages, scrollToCommentId]);

  // The titles of tasks in the messages load later and make the chat longer, so go to the end once more
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el && isAtEnd.current) el.scrollTop = el.scrollHeight;
  }, [keyInfo]);

  useEffect(() => {
    if (!isEditing && !replyingTo) return;
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [isEditing, editingMessageId, replyingTo]);

  const participantNames = useMemo(
    () => chatParticipants.map((member) => member.member_name),
    [chatParticipants],
  );
  const subtaskTitles = useMemo(
    () => subtasks.map((subtask) => subtask.title),
    [subtasks],
  );

  const handleKeyDown = (event) => {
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
    // Project chat says who may delete other people's messages. On a task these are admins and managers
    canModerate: canDeleteOthers ?? (!isClientPortal && isAdminOrManagerRole(teamRole)),
    mentions,
    participantNames,
    subtaskTitles,
    handleKeyDown,
    currentClientId,
  };
}
