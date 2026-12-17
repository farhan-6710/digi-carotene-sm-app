import { useCallback, useMemo, useState } from "react";

import { TableLoadingState } from "@/shared/components/LoadingSpinner";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useProjectChat } from "@/features/chat/hooks/useProjectChat";
import type { ProjectMessage } from "@/features/chat/types/projectMessage";
import { buildProjectChatParticipants, canUseProjectChat } from "@/features/chat/utils/projectChatAccess";
import { TaskChat } from "@/features/tasks-management/components/TaskChat";
import { fetchProjectMessages } from "@/services/chat/projectMessagesService";
import { toTaskMessage, toTaskParticipants } from "@/features/chat/utils/projectChatMessageUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { useFetch } from "@/shared/hooks/useFetch";
import type { ProjectChatSectionProps } from "@/features/chat/types/components";

export function ProjectChatSection({
  project,
  teamMembers,
}: ProjectChatSectionProps) {
  const { teamMemberId, clientId, teamRole } = useAuth();
  const [chatError, setChatError] = useState<string | null>(null);

  const allowed = canUseProjectChat({
    project,
    teamMemberId,
    clientId,
    teamRole,
  });

  const load = useCallback(() => {
    if (!allowed) return Promise.resolve([] as ProjectMessage[]);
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
