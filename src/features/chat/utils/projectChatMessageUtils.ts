import type { ProjectMessage } from "@/features/chat/types/projectMessage";
import type { buildProjectChatParticipants } from "@/features/chat/utils/projectChatAccess";
import type { TaskChatParticipant } from "@/features/tasks-management/types/taskChat";
import type { TaskMessage } from "@/features/tasks-management/types/types";

/** Project messages reuse the task chat UI; this maps them to its message shape. */
export function toTaskMessage(message: ProjectMessage): TaskMessage {
  return {
    id: message.id,
    task_id: message.sm_project_id,
    author_team_member_id: message.author_team_member_id,
    author_client_id: message.author_client_id,
    body: message.body,
    mentioned_team_member_ids: message.mentioned_team_member_ids,
    mentioned_client_ids: message.mentioned_client_ids,
    created_at: message.created_at,
    parent_comment_id: null,
    edited_at: null,
    deleted_at: null,
    author: message.author,
    author_client: message.author_client,
  };
}

/** Project participants have no mention roles. */
export function toTaskParticipants(
  participants: ReturnType<typeof buildProjectChatParticipants>,
): TaskChatParticipant[] {
  return participants.map((participant) => ({
    id: participant.id,
    member_name: participant.member_name,
    roles: [],
    kind: participant.kind,
  }));
}
