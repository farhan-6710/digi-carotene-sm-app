import { TaskChatMessage } from "@/features/tasks-management/components/TaskChatMessage";
import type { TaskChatMessageListProps } from "@/features/tasks-management/types/taskChatParts";
import type { TaskMessage } from "@/features/tasks-management/types/types";

export function TaskChatMessageList({
  threads,
  currentTeamMemberId,
  currentClientId,
  canModerate,
  editingMessageId,
  participantNames,
  subtaskTitles,
  keyInfo,
  attachmentsByComment,
  disabled,
  onReplyMessage,
  onEditMessage,
  onDeleteMessage,
}: TaskChatMessageListProps) {
  if (threads.length === 0) {
    return <p className="text-sm text-muted-foreground">No comments yet. Start the conversation.</p>;
  }

  const renderMessage = (message: TaskMessage, canReply: boolean, isDeletedMarker = false) => {
    const isMine =
      (Boolean(currentTeamMemberId) && message.author_team_member_id === currentTeamMemberId) ||
      (Boolean(currentClientId) && message.author_client_id === currentClientId);

    return (
      <TaskChatMessage
        key={message.id}
        message={message}
        isMine={isMine}
        isEditing={editingMessageId === message.id}
        isDeletedMarker={isDeletedMarker}
        canDelete={isMine || canModerate}
        participantNames={participantNames}
        subtaskTitles={subtaskTitles}
        keyInfo={keyInfo}
        attachments={attachmentsByComment?.[message.id]}
        disabled={disabled}
        onReply={canReply && onReplyMessage ? () => onReplyMessage(message) : undefined}
        onEdit={() => onEditMessage?.(message)}
        onDelete={() => onDeleteMessage?.(message.id)}
      />
    );
  };

  return (
    <>
      {threads.map(({ root, replies, isDeleted }) => (
        <div key={root.id} className="flex flex-col gap-2">
          {renderMessage(root, !isDeleted, isDeleted)}
          {replies.length > 0 ? (
            <div className="ml-4 flex flex-col gap-2 border-l-2 border-border pl-3 sm:ml-6">
              {replies.map((reply) => renderMessage(reply, false))}
            </div>
          ) : null}
        </div>
      ))}
    </>
  );
}
