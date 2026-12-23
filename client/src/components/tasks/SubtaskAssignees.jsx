import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TaskPeopleSelect } from "@/components/tasks/TaskPeopleSelect";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchDevProject } from "@/services/projects/devProjectsService";
import { fetchOtherProject } from "@/services/projects/otherProjectsService";
import { fetchProject } from "@/services/projects/projectsService";
import { encodeTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";
import { getProjectAssociatedMemberIds } from "@/utils/tasks/taskProjectUtils";

// Picks who does a subtask: the manager and the team of the project, and whoever is already picked.
// task: any task on that project
export function SubtaskAssignees({ task, value, onChange, disabled }) {
  const { teamMemberId } = useAuth();
  const { sm_project_id: smId, dev_project_id: devId, other_project_id: otherId } = task;

  // Fetch the project, for the people on it
  const projectQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_PROJECT(smId ?? devId ?? otherId),
    queryFn: () => {
      if (smId) return fetchProject(smId);
      if (devId) return fetchDevProject(devId);
      return fetchOtherProject(otherId);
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
      <TaskPeopleSelect
        label="Who does it? *"
        value={value}
        onChange={onChange}
        allowedMemberIds={memberIds}
        disabled={disabled}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || !memberIds.includes(teamMemberId) || value.includes(myselfKey)}
        onClick={() => onChange([...value, myselfKey])}
      >
        Assign to me
      </Button>
    </div>
  );
}
