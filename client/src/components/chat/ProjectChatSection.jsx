import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ProjectChatReaders } from "@/components/chat/ProjectChatReaders";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChatThread } from "@/hooks/chat/useChatThread";
import { useLinkedMessage } from "@/hooks/chat/useLinkedMessage";
import {
  createProjectMessage,
  deleteProjectMessage,
  fetchProjectMessages,
  updateProjectMessage,
} from "@/services/chat/projectMessagesService";
import { canUseProjectChat, getProjectChatPeople } from "@/utils/chat/projectChatAccess";

// The chat on the page of a social media project. Only its own people see it.
// isShown: false while another tab is open. It stays here then, so what was typed is not lost
export function ProjectChatSection({ project, teamMembers, isShown }) {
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

  const { chatRef, messageId } = useLinkedMessage(messages.isSuccess && isShown);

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

  if (!canUseChat || !isShown) return null;
  if (messages.isPending) {
    return (
      <div className="raised-card">
        <RowsSkeleton rows={6} className="px-4 sm:px-5" />
      </div>
    );
  }

  const loadError = messages.isError ? (
    <ErrorBanner message={messages.error.message} onRetry={() => void messages.refetch()} />
  ) : null;
  if (messages.isLoadingError) {
    return (
      <section className="space-y-3">
        <SectionHeading heading="Project chat" />
        {loadError}
      </section>
    );
  }

  return (
    <section ref={chatRef} className="space-y-3">
      {loadError}
      {saveError ? <ErrorBanner message={saveError} /> : null}
      {/* key: another message from the chat window is scrolled to again */}
      <FadeIn>
        <TaskChat
          key={messageId}
          title="Project chat"
          description={<ProjectChatReaders people={people} isClient={Boolean(clientId) && !teamMemberId} />}
          placeholder="Write a message, @ for a person…"
          emptyPeopleMessage="No matching people on this project."
          enableSubtaskMentions={false}
          canDeleteOthers={teamRole === "admin"}
          messages={messages.data}
          currentTeamMemberId={teamMemberId}
          currentClientId={clientId}
          chatParticipants={people}
          {...chatProps}
          scrollToCommentId={messageId}
          onRefresh={() => void messages.refetch()}
          isRefreshing={messages.isFetching}
        />
      </FadeIn>
    </section>
  );
}
