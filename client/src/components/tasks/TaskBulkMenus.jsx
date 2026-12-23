import { CalendarClock, ChevronDown, Trash2, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { commonStatusActions } from "@/utils/tasks/taskBulk";

// What can be changed for the selected tasks: people, due date and status, and the rest under "More"
export function TaskBulkMenus({ tasks, disabled, onStatus, onPriority, onPick, onDelete }) {
  const { teamMemberId, teamRole } = useAuth();
  const { can } = usePermissions();
  const statusActions = commonStatusActions(tasks, { teamMemberId, isAdminOrManager: isAdminOrManagerRole(teamRole) });

  const menuButton = (label) => (
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="outline" size="sm" disabled={disabled}>
        {label} <ChevronDown className="opacity-60" aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
  );

  return (
    <>
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onPick("assignee")}>
        <UserPlus aria-hidden="true" /> <span className="sr-only md:not-sr-only">Assign</span>
      </Button>
      <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => onPick("due")}>
        <CalendarClock aria-hidden="true" /> <span className="sr-only md:not-sr-only">Due date</span>
      </Button>
      <DropdownMenu>
        {menuButton("Status")}
        <DropdownMenuContent align="start" className="max-w-60">
          {statusActions.length === 0 ? (
            <p className="px-2 py-1.5 text-muted-foreground">No status change fits all of these tasks.</p>
          ) : null}
          {statusActions.map((action) => (
            <DropdownMenuItem key={action.id} onSelect={() => onStatus(action)}>
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        {menuButton("More")}
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>Priority</DropdownMenuLabel>
          {TASK_PRIORITIES.map((priority) => (
            <DropdownMenuItem key={priority} onSelect={() => onPriority(priority)}>
              {TASK_PRIORITY_LABELS[priority]}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => onPick("reviewer")}>Set the reviewer</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onPick("project")}>Move to a project</DropdownMenuItem>
          {can("tasks.delete") ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onDelete}>
                <Trash2 aria-hidden="true" /> Delete
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
