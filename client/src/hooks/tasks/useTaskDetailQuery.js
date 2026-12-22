import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { canAccessTask } from "@/utils/tasks/taskAccessUtils";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchTaskById } from "@/services/tasks/taskPagesService";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = { task: null, messages: [], adminMembers: [] };

export function useTaskDetailQuery(taskId) {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(async () => {
    if (!taskId) return EMPTY;

    const task = await fetchTaskById(taskId);
    if (!task) return EMPTY;

    if (!canAccessTask({ task, teamRole, teamMemberId })) {
      return EMPTY;
    }

    const [messages, adminMembers] = await Promise.all([
      fetchTaskComments(taskId),
      fetchAdminTeamMembers(),
    ]);

    return { task, messages, adminMembers };
  }, [taskId, teamMemberId, teamRole]);

  const { data, isLoading, isRefreshing, error, setError, reload } = useFetch(load, EMPTY);

  return {
    task: data.task,
    messages: data.messages,
    adminMembers: data.adminMembers,
    isLoading,
    isRefreshing,
    error,
    setError,
    reload,
  };
}
