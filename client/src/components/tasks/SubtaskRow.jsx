import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { Checkbox } from "@/components/ui/checkbox";
import { CLIENT_TASK_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

// One subtask: a tick box that completes it, then what, who, until when and its status. A click opens it.
// status: what useChangeTaskStatus returns, null for a client, who has no tick boxes and their own words for a status
export function SubtaskRow({ subtask, path, status }) {
  const { teamRole, teamMemberId } = useAuth();
  const isDone = subtask.status === "done";
  const isManager = isAdminOrManagerRole(teamRole) || subtask.projects?.manager_id === teamMemberId;
  const complete = availableTaskActions(subtask, { teamMemberId, isManager }).find((action) => action.id === "complete");
  const people = formatAssigneeLabel(subtask.assignees, { member: subtask.assigned_to, client: subtask.client }, { empty: "Nobody" });

  let tickBox = null;
  if (status?.savingId === subtask.id) {
    tickBox = (
      <span role="status" aria-label="Saving" className="flex size-4 shrink-0 items-center justify-center">
        <LoadingSpinner size="sm" />
      </span>
    );
  } else if (status) {
    tickBox = (
      <Checkbox
        checked={isDone}
        disabled={!complete || status.isSaving}
        aria-label={`Done: ${subtask.title}`}
        onCheckedChange={() => status.changeStatus(subtask, complete)}
      />
    );
  }

  return (
    <li className="flex items-center gap-3">
      {tickBox}
      <Link
        to={path}
        className="group flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="min-w-0 flex-1 basis-52">
          <span className={cn("block font-medium wrap-anywhere group-hover:underline", isDone && "text-muted-foreground")}>
            {subtask.title}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {people} · <TaskDueText task={subtask} />
          </span>
        </span>
        <StatusLabel label={(status ? TASK_STATUS_LABELS : CLIENT_TASK_STATUS_LABELS)[subtask.status]} {...TASK_STEPS[subtask.status]} className="sm:w-44" />
      </Link>
    </li>
  );
}
