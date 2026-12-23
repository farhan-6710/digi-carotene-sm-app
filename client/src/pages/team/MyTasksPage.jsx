import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { ViewAsPicker } from "@/components/tasks/ViewAsPicker";
import { Button } from "@/components/ui/button";
import { TASKS_SHOW_PARAM, WAITING_TASKS_LABELS } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { VIEW_AS_PARAM } from "@/constants/tasks/taskFilters";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { listenForTaskChanges } from "@/lib/socket";
import { fetchMyTasks, fetchNeedsAttention } from "@/services/tasks/tasksService";
import { getWaitingTasks } from "@/utils/dashboard/waitingTasks";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

const ALL_DATES = { mode: "all" };

// The tasks and subtasks of one person: your own, and for admins and managers also those of a teammate.
// ?show= leaves only those that wait for you, whatever their date: the Dashboard links to them
export function MyTasksPage() {
  const { teamRole, teamMemberId } = useAuth();
  const [viewAs, setViewAs] = useUrlParam(VIEW_AS_PARAM, "");
  const [show, setShow] = useUrlParam(TASKS_SHOW_PARAM, "", Object.keys(WAITING_TASKS_LABELS));
  const canViewAs = isAdminOrManagerRole(teamRole);
  const teammateId = canViewAs && viewAs ? viewAs : undefined;
  const personId = teammateId ?? teamMemberId ?? "";

  // Fetch the tasks using the tasks API, and again when a task changes somewhere else
  const myTasks = useQuery({
    queryKey: QUERY_KEYS.MY_TASKS(personId),
    queryFn: () => fetchMyTasks({ member_id: teammateId }),
    enabled: !show,
  });
  useEffect(listenForTaskChanges, []);

  // Fetch the same tasks as the Dashboard, so the numbers are the same
  const waitingTasks = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    select: (tasks) => getWaitingTasks(tasks, teamMemberId, new Date())[show],
    enabled: Boolean(show),
  });

  const showButton = (
    <Button type="button" variant="outline" size="sm" className="border-primary bg-secondary text-secondary-foreground" onClick={() => setShow("")}>
      {WAITING_TASKS_LABELS[show]}
      <X className="size-3.5" aria-label="Remove" />
    </Button>
  );
  const viewAsPicker = canViewAs ? (
    <ViewAsPicker value={personId} selfId={teamMemberId ?? ""} onChange={setViewAs} />
  ) : null;

  return (
    <TasksWorkspace
      key={show}
      tasksQuery={show ? waitingTasks : myTasks}
      activeTab="my"
      description="Your tasks and review requests."
      startPeriod={show ? ALL_DATES : undefined}
      viewAsPicker={show ? showButton : viewAsPicker}
    />
  );
}
