import { useQuery, useQueryClient } from "@tanstack/react-query";

import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { ViewAsPicker } from "@/components/tasks/ViewAsPicker";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { VIEW_AS_PARAM } from "@/constants/tasks/myTasks";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { fetchMyTasks } from "@/services/tasks/tasksService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// The tasks and subtasks of one person: your own, and for admins and managers also those of a teammate
export function MyTasksPage() {
  const queryClient = useQueryClient();
  const { teamRole, teamMemberId } = useAuth();
  const [viewAs, setViewAs] = useUrlParam(VIEW_AS_PARAM, "");
  const canViewAs = isAdminOrManagerRole(teamRole);
  const teammateId = canViewAs && viewAs ? viewAs : undefined;
  const personId = teammateId ?? teamMemberId ?? "";

  // Fetch the tasks using the tasks API, and again when a task changes somewhere else
  const tasksQuery = useQuery({
    queryKey: QUERY_KEYS.MY_TASKS(personId),
    queryFn: () => fetchMyTasks({ member_id: teammateId }),
  });
  useTaskRealtime({ onTaskChange: () => refreshTasks(queryClient) });

  return (
    <TasksWorkspace
      tasksQuery={tasksQuery}
      activeTab="my"
      description="Your tasks and review requests."
      viewAsPicker={
        canViewAs ? <ViewAsPicker value={personId} selfId={teamMemberId ?? ""} onChange={setViewAs} /> : null
      }
    />
  );
}
