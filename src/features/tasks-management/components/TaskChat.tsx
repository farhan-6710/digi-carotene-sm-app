import { TaskChatComposer } from "@/features/tasks-management/components/TaskChatComposer";
import { TaskChatHeader } from "@/features/tasks-management/components/TaskChatHeader";
import { TaskChatMentionPicker } from "@/features/tasks-management/components/TaskChatMentionPicker";
import { TaskChatMessageList } from "@/features/tasks-management/components/TaskChatMessageList";
import { TASK_CHAT_DEFAULTS } from "@/features/tasks-management/constants/taskChatDefaults";
import { useTaskChatView } from "@/features/tasks-management/hooks/useTaskChatView";
import type { TaskChatProps } from "@/features/tasks-management/types/taskChat";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

export function TaskChat(props: TaskChatProps) {
  const {
    messages,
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
    editingMessageId = null,
    onEditMessage,
    onCancelEdit,
    onDeleteMessage,
    deleteConfirmOpen = false,
    onDeleteConfirmOpenChange,
    onConfirmDelete,
    isDeleting = false,
  } = props;

  const {
    textareaRef,
    messagesContainerRef,
    isEditing,
    isClientPortal,
    currentClientId,
    mentions,
    participantNames,
    subtaskTitles,
    handleKeyDown,
  } = useTaskChatView(props);
  const busy = isSending || isDeleting;

  return (
    <div className="flex h-full max-h-[min(40rem,calc(100dvh-12rem))] min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:min-h-[28rem]">
      <TaskChatHeader
        title={title}
        description={description}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        disabled={isRefreshing || busy}
      />

      <div
        ref={messagesContainerRef}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 sm:px-5"
      >
        <TaskChatMessageList
          messages={messages}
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

      <div className="relative shrink-0 border-t border-border px-4 py-4 sm:px-5">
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
          isSending={isSending}
          disabled={busy}
          onDraftChange={onDraftChange}
          onCursorChange={mentions.syncMentionState}
          onKeyDown={handleKeyDown}
          onSend={onSend}
          onCancelEdit={onCancelEdit}
        />
      </div>

      {onDeleteConfirmOpenChange && onConfirmDelete ? (
        <ConfirmationModal
          open={deleteConfirmOpen}
          onOpenChange={onDeleteConfirmOpenChange}
          title="Delete message?"
          description="This removes the message from the task chat. This cannot be undone."
          confirmLabel="Delete"
          confirmVariant="destructive"
          loading={isDeleting}
          onConfirm={onConfirmDelete}
        />
      ) : null}
    </div>
  );
}
