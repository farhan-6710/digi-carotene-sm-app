import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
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

  const chatProps = useChatThread({
    createMessage: (data) => createProjectMessage({ project_id: project.id, ...data }),
    updateMessage: updateProjectMessage,
    deleteMessage: deleteProjectMessage,
    chatParticipants: people,
    reload: refreshChat,
    setError: setSaveError,
  });

  if (!canUseChat) return null;
  if (messages.isPending) return <RowsSkeleton rows={4} className="px-6" />;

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
        {...chatProps}
        onRefresh={() => void messages.refetch()}
        isRefreshing={messages.isFetching}
      />
    </section>
  );
}
