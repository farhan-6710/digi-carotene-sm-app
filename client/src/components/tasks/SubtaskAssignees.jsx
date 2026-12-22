import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TaskAssigneesSelect } from "@/components/tasks/TaskAssigneesSelect";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchDevProjectById } from "@/services/projects/devProjectsService";
import { fetchOtherProjectById } from "@/services/projects/otherProjectsService";
import { fetchProjectById } from "@/services/projects/projectsService";
import { encodeTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";
import { getProjectAssociatedMemberIds } from "@/utils/tasks/taskProjectPeopleUtils";

// Picks who does a subtask: the manager and the team of the project, and whoever is already picked.
// task: any task on that project
export function SubtaskAssignees({ task, value, onChange, disabled }) {
  const { teamMemberId } = useAuth();
  const { sm_project_id: smId, dev_project_id: devId, other_project_id: otherId } = task;

  // Fetch the project, for the people on it
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_PROJECT(smId ?? devId ?? otherId),
    queryFn: () => {
      if (smId) return fetchProjectById(smId);
      if (devId) return fetchDevProjectById(devId);
      return fetchOtherProjectById(otherId);
    },
  });
  if (projectQuery.isPending) return <RowsSkeleton rows={1} />;

  const memberIds = projectQuery.data ? getProjectAssociatedMemberIds(projectQuery.data) : [];
  const myselfKey = encodeTaskAssignee("team", teamMemberId);

  return (
    <div className="space-y-2">
      {projectQuery.isLoadingError ? (
        <ErrorBanner
          message="Could not load the project team, so only the people already picked are here."
          onRetry={() => void projectQuery.refetch()}
        />
      ) : null}
      <TaskAssigneesSelect value={value} onChange={onChange} allowedMemberIds={memberIds} disabled={disabled} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || !memberIds.includes(teamMemberId) || value.includes(myselfKey)}
        onClick={() => onChange([...value, myselfKey])}
      >
        Assign myself
      </Button>
    </div>
  );
}
