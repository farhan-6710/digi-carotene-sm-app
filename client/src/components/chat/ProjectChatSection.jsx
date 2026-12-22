import { useCallback, useMemo, useState } from "react";

import { TableLoadingState } from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/hooks/auth/useAuth";
import { useProjectChat } from "@/hooks/chat/useProjectChat";
import { buildProjectChatParticipants, canUseProjectChat } from "@/utils/chat/projectChatAccess";
import { TaskChat } from "@/components/tasks/TaskChat";
import { fetchProjectMessages } from "@/services/chat/projectMessagesService";
import { toTaskMessage, toTaskParticipants } from "@/utils/chat/projectChatMessageUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { useFetch } from "@/hooks/shared/useFetch";

export function ProjectChatSection({
  project,
  teamMembers,
}) {
  const { teamMemberId, clientId, teamRole } = useAuth();
  const [chatError, setChatError] = useState(null);

  const allowed = canUseProjectChat({
    project,
    teamMemberId,
    clientId,
    teamRole,
  });

  const load = useCallback(() => {
    if (!allowed) return Promise.resolve([]);
    return fetchProjectMessages(project.id);
  }, [allowed, project.id]);

  const { data: messages, isLoading, isRefreshing, reload } = useFetch(load, []);

  const chatParticipants = useMemo(
    () =>
      buildProjectChatParticipants({
        project,
        teamMembers,
        excludeId: teamMemberId ?? clientId,
      }),
    [clientId, project, teamMemberId, teamMembers],
  );

  const taskParticipants = useMemo(
    () => toTaskParticipants(chatParticipants),
    [chatParticipants],
  );

  const chat = useProjectChat({
    smProjectId: project.id,
    chatParticipants,
    reload,
    setError: setChatError,
  });

  if (!allowed) return null;
  if (isLoading && messages.length === 0) return <TableLoadingState />;

  return (
    <section className="space-y-3">
      {chatError ? <ErrorBanner message={chatError} /> : null}
      <TaskChat
        title="Project chat"
        description="Message the client, manager, and project team. Use @ to mention someone. Refresh for new replies."
        placeholder="Write a message… @ people"
        emptyPeopleMessage="No matching people on this project."
        enableSubtaskMentions={false}
        messages={messages.map(toTaskMessage)}
        currentTeamMemberId={teamMemberId}
        currentClientId={clientId}
        chatParticipants={taskParticipants}
        {...chat.threadProps}
        onRefresh={() => void reload()}
        isRefreshing={isRefreshing}
      />
    </section>
  );
}
