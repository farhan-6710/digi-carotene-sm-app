import { useMemo, useRef, useState, type KeyboardEvent } from "react";

import type { ActiveMention, TaskChatParticipant } from "@/features/tasks-management/types/taskChat";
import type { UseTaskChatMentionsOptions } from "@/features/tasks-management/types/taskChatParts";
import {
  filterMentionParticipants,
  filterSubtaskMentionOptions,
  getActiveMention,
  insertMention,
} from "@/features/tasks-management/utils/taskChatMentionUtils";

/** `@person` and `/subtask` picker state for the task chat composer. */
export function useTaskChatMentions({
  draft,
  onDraftChange,
  chatParticipants,
  subtasks,
  currentTeamMemberId,
  currentClientId,
  enableSubtaskMentions,
  textareaRef,
}: UseTaskChatMentionsOptions) {
  const [cursorIndex, setCursorIndex] = useState(0);
  const [activeMention, setActiveMention] = useState<ActiveMention | null>(null);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const mentionKeyRef = useRef("");

  const mentionParticipants = useMemo(
    () =>
      chatParticipants.filter((member) => {
        if (currentTeamMemberId && member.id === currentTeamMemberId) return false;
        if (currentClientId && member.id === currentClientId) return false;
        return true;
      }),
    [chatParticipants, currentClientId, currentTeamMemberId],
  );

  const personOptions = useMemo(() => {
    if (!activeMention || activeMention.kind !== "person") return [] as TaskChatParticipant[];
    return filterMentionParticipants(mentionParticipants, activeMention.query);
  }, [activeMention, mentionParticipants]);

  const subtaskOptions = useMemo(() => {
    if (!enableSubtaskMentions || !activeMention || activeMention.kind !== "subtask") return [];
    return filterSubtaskMentionOptions(subtasks, activeMention.query);
  }, [activeMention, enableSubtaskMentions, subtasks]);

  const pickerOpen =
    Boolean(activeMention) &&
    ((activeMention?.kind === "person" && mentionParticipants.length > 0) ||
      (enableSubtaskMentions && activeMention?.kind === "subtask" && subtasks.length > 0));
  const optionCount = activeMention?.kind === "subtask" ? subtaskOptions.length : personOptions.length;

  const syncMentionState = (text: string, nextCursor: number) => {
    setCursorIndex(nextCursor);
    const nextMention = getActiveMention(text, nextCursor, { allowSubtaskMentions: enableSubtaskMentions });
    setActiveMention(nextMention);
    const nextKey = nextMention ? `${nextMention.kind}:${nextMention.startIndex}:${nextMention.query}` : "";
    if (nextKey !== mentionKeyRef.current) {
      mentionKeyRef.current = nextKey;
      setHighlightIndex(0);
    }
  };

  const applyMention = (kind: ActiveMention["kind"], label: string) => {
    if (!activeMention || activeMention.kind !== kind) return;
    const { nextText, nextCursor } = insertMention(draft, cursorIndex, activeMention, label);
    onDraftChange(nextText);
    setActiveMention(null);
    mentionKeyRef.current = "";
    setCursorIndex(nextCursor);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCursor, nextCursor);
    });
  };

  /** Arrow keys, Enter/Tab and Escape while the picker is open. Returns true when handled. */
  const handlePickerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): boolean => {
    if (!pickerOpen || optionCount === 0) return false;
    if (event.key === "ArrowDown") {
      setHighlightIndex((current) => (current + 1 >= optionCount ? 0 : current + 1));
    } else if (event.key === "ArrowUp") {
      setHighlightIndex((current) => (current - 1 < 0 ? optionCount - 1 : current - 1));
    } else if (event.key === "Enter" || event.key === "Tab") {
      if (activeMention?.kind === "subtask") {
        const selected = subtaskOptions[highlightIndex];
        if (selected) applyMention("subtask", selected.title);
      } else {
        const selected = personOptions[highlightIndex];
        if (selected) applyMention("person", selected.member_name);
      }
    } else if (event.key === "Escape") {
      setActiveMention(null);
    } else {
      return false;
    }
    event.preventDefault();
    return true;
  };

  return {
    activeMention: pickerOpen ? activeMention : null,
    personOptions,
    subtaskOptions,
    highlightIndex,
    syncMentionState,
    applyPersonMention: (member: TaskChatParticipant) => applyMention("person", member.member_name),
    applySubtaskMention: (subtask: { title: string }) => applyMention("subtask", subtask.title),
    handlePickerKeyDown,
  };
}
