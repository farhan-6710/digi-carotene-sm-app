import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TableLoadingState } from "@/components/shared/LoadingSpinner";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChatThread } from "@/hooks/chat/useChatThread";
import {
  createProjectMessage,
  deleteProjectMessage,
  fetchProjectMessages,
  updateProjectMessage,
} from "@/services/chat/projectMessagesService";
import { canUseProjectChat, getProjectChatPeople } from "@/utils/chat/projectChatAccess";

const toMentionColumns = ({ mentionedTeamMemberIds, mentionedClientIds }) => ({
  mentioned_team_member_ids: mentionedTeamMemberIds,
  mentioned_client_ids: mentionedClientIds,
});

// The chat on the page of a social media project. Only its own people see it
export function ProjectChatSection({ project, teamMembers }) {
  const queryClient = useQueryClient();
  const { teamMemberId, clientId, teamRole } = useAuth();
  const [saveError, setSaveError] = useState(null);
  const canUseChat = canUseProjectChat({ project, teamMemberId, clientId, teamRole });

  // Fetch the messages
  const messages = useQuery({
    queryKey: QUERY_KEYS.PROJECT_MESSAGES(project.id),
    queryFn: () => fetchProjectMessages(project.id),
    enabled: canUseChat,
  });

  const people = useMemo(
    () => getProjectChatPeople({ project, teamMembers, readerId: teamMemberId ?? clientId }),
    [project, teamMembers, teamMemberId, clientId],
  );

  // After a change, load the messages again, and the chat window in the background
  const refreshChat = () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS });
    return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECT_MESSAGES(project.id) });
  };

  const { threadProps } = useChatThread({
    api: {
      create: (body, mentions) =>
        createProjectMessage({ project_id: project.id, body, ...toMentionColumns(mentions) }),
      update: (messageId, body, mentions) => updateProjectMessage(messageId, { body, ...toMentionColumns(mentions) }),
      remove: deleteProjectMessage,
    },
    chatParticipants: people,
    reload: refreshChat,
    setError: setSaveError,
  });

  if (!canUseChat) return null;
  if (messages.isPending) return <TableLoadingState />;

  const loadError = messages.isError ? (
    <ErrorBanner message={messages.error.message} onRetry={() => void messages.refetch()} />
  ) : null;
  if (messages.isLoadingError) return loadError;

  return (
    <section className="space-y-3">
      {loadError}
      {saveError ? <ErrorBanner message={saveError} /> : null}
      <TaskChat
        title="Project chat"
        description="Message the client, manager, and project team. Use @ to mention someone. Refresh for new replies."
        placeholder="Write a message… @ people"
        emptyPeopleMessage="No matching people on this project."
        enableSubtaskMentions={false}
        canDeleteOthers={teamRole === "admin"}
        messages={messages.data}
        currentTeamMemberId={teamMemberId}
        currentClientId={clientId}
        chatParticipants={people}
        {...threadProps}
        onRefresh={() => void messages.refetch()}
        isRefreshing={messages.isFetching}
      />
    </section>
  );
}
