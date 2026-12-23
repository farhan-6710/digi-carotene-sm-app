import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { TaskChatMessage } from "@/components/tasks/TaskChatMessage";

// All messages, each with its replies below it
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
}) {
  if (threads.length === 0) {
    return <DataTableEmpty picture="no-messages" message="No comments yet. Write the first one." />;
  }

  const renderMessage = (message, canReply, isDeletedMarker = false) => {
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
        <div key={root.id} className="flex flex-col gap-3">
          {renderMessage(root, !isDeleted, isDeleted)}
          {replies.length > 0 ? (
            <div className="ml-3.5 flex flex-col gap-3 border-l pl-4">
              {replies.map((reply) => renderMessage(reply, false))}
            </div>
          ) : null}
        </div>
      ))}
    </>
  );
}
