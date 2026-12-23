import { useMemo } from "react";

import { TaskChatDeleteConfirm } from "@/components/tasks/TaskChatDeleteConfirm";
import { TaskChatComposer } from "@/components/tasks/TaskChatComposer";
import { TaskChatHeader } from "@/components/tasks/TaskChatHeader";
import { TaskChatMentionPicker } from "@/components/tasks/TaskChatMentionPicker";
import { TaskChatMessageList } from "@/components/tasks/TaskChatMessageList";
import { TASK_CHAT_DEFAULTS } from "@/constants/tasks/taskChatDefaults";
import { useTaskChatView } from "@/hooks/tasks/useTaskChatView";
import { groupByComment } from "@/utils/tasks/attachmentFiles";

// The chat of a task or a project: the messages, and the box to write one
export function TaskChat(props) {
  const {
    currentTeamMemberId,
    title = TASK_CHAT_DEFAULTS.title,
    description = TASK_CHAT_DEFAULTS.description,
    placeholder = TASK_CHAT_DEFAULTS.placeholder,
    emptyPeopleMessage = TASK_CHAT_DEFAULTS.emptyPeopleMessage,
    draft,
    onDraftChange,
    onSend,
    onRefresh,
    isSending,
    isRefreshing = false,
    editingMessageId = null, replyingTo = null, onCancelReply, onReplyMessage, onEditMessage, onCancelEdit, onDeleteMessage,
    deleteConfirmOpen = false, onDeleteConfirmOpenChange, onConfirmDelete, isDeleting = false,
    attachments,
  } = props;

  const {
    textareaRef,
    messagesContainerRef,
    isEditing,
    isClientPortal,
    currentClientId,
    threads,
    keyInfo,
    canModerate,
    mentions,
    participantNames,
    subtaskTitles,
    handleKeyDown,
  } = useTaskChatView(props);
  const busy = isSending || isDeleting;
  const attachmentsByComment = useMemo(() => groupByComment(attachments ?? []), [attachments]);

  return (
    <div className="flex h-full max-h-[min(40rem,calc(100dvh-12rem))] min-h-[24rem] flex-col overflow-hidden raised-card lg:min-h-[28rem]">
      <TaskChatHeader
        title={title}
        description={description}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        disabled={isRefreshing || busy}
      />

      <div
        ref={messagesContainerRef}
        role="log"
        aria-label={title}
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 -outline-offset-2 sm:px-5"
      >
        <TaskChatMessageList
          threads={threads}
          canModerate={canModerate}
          keyInfo={keyInfo}
          attachmentsByComment={attachmentsByComment}
          onReplyMessage={onReplyMessage}
          currentTeamMemberId={currentTeamMemberId}
          currentClientId={currentClientId}
          editingMessageId={editingMessageId}
          participantNames={participantNames}
          subtaskTitles={subtaskTitles}
          disabled={busy}
          onEditMessage={onEditMessage}
          onDeleteMessage={onDeleteMessage}
        />
      </div>

      <div className="relative shrink-0 border-t px-3 py-3 sm:px-4">
        <TaskChatMentionPicker
          activeMention={mentions.activeMention}
          personOptions={mentions.personOptions}
          subtaskOptions={mentions.subtaskOptions}
          highlightIndex={mentions.highlightIndex}
          emptyPeopleMessage={emptyPeopleMessage}
          isClientPortal={isClientPortal}
          onPickPerson={mentions.applyPersonMention}
          onPickSubtask={mentions.applySubtaskMention}
        />
        <TaskChatComposer
          textareaRef={textareaRef}
          draft={draft}
          placeholder={placeholder}
          isEditing={isEditing}
          replyingToName={replyingTo ? (replyingTo.author?.member_name ?? replyingTo.author_client?.client_name ?? "comment") : null}
          onCancelReply={onCancelReply}
          isSending={isSending}
          disabled={busy}
          onDraftChange={onDraftChange}
          onCursorChange={mentions.syncMentionState}
          onKeyDown={handleKeyDown}
          onSend={onSend}
          pendingFiles={props.pendingFiles}
          onPickFiles={props.onPickFiles}
          onRemoveFile={props.onRemoveFile}
          onCancelEdit={onCancelEdit}
        />
      </div>

      {onDeleteConfirmOpenChange && onConfirmDelete ? (
        <TaskChatDeleteConfirm open={deleteConfirmOpen} onOpenChange={onDeleteConfirmOpenChange} loading={isDeleting} onConfirm={onConfirmDelete} />
      ) : null}
    </div>
  );
}
