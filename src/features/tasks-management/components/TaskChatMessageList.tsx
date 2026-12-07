import { TaskChatMessage } from "@/features/tasks-management/components/TaskChatMessage";
import type { TaskChatMessageListProps } from "@/features/tasks-management/types/taskChatParts";

export function TaskChatMessageList({
  messages,
  currentTeamMemberId,
  currentClientId,
  editingMessageId,
  participantNames,
  subtaskTitles,
  disabled,
  onEditMessage,
  onDeleteMessage,
}: TaskChatMessageListProps) {
  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No messages yet. Start the conversation.
      </p>
    );
  }

  return (
    <>
      {messages.map((message) => {
        const isMine =
          (Boolean(currentTeamMemberId) &&
            message.author_team_member_id === currentTeamMemberId) ||
          (Boolean(currentClientId) &&
            message.author_client_id === currentClientId);

        return (
          <TaskChatMessage
            key={message.id}
            message={message}
            isMine={isMine}
            isEditing={editingMessageId === message.id}
            participantNames={participantNames}
            subtaskTitles={subtaskTitles}
            disabled={disabled}
            onEdit={() => onEditMessage?.(message)}
            onDelete={() => onDeleteMessage?.(message.id)}
          />
        );
      })}
    </>
  );
}
