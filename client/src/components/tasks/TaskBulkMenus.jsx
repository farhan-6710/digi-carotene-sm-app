import { ChevronDown, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BULK_MENU_BUTTON_CLASS, BULK_PICKS } from "@/constants/tasks/taskBulk";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { commonStatusActions } from "@/utils/tasks/taskBulk";

// The Status, Priority and More menus for the selected tasks
export function TaskBulkMenus({ tasks, disabled, onStatus, onPriority, onPick, onDelete }) {
  const { teamMemberId, teamRole } = useAuth();
  const { can } = usePermissions();
  const statusActions = commonStatusActions(tasks, { teamMemberId, isAdminOrManager: isAdminOrManagerRole(teamRole) });
  const hasNoStatus = statusActions.length === 0;

  const menuButton = (label, isDisabled, title) => (
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="outline" size="sm" className={BULK_MENU_BUTTON_CLASS} disabled={isDisabled} title={title}>
        {label} <ChevronDown className="size-3.5 opacity-60" />
      </Button>
    </DropdownMenuTrigger>
  );

  return (
    <>
      <DropdownMenu>
        {menuButton("Status", disabled || hasNoStatus, hasNoStatus ? "No status change fits every selected task" : undefined)}
        <DropdownMenuContent align="start">
          {statusActions.map((action) => (
            <DropdownMenuItem key={action.id} onSelect={() => onStatus(action)}>
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        {menuButton("Priority", disabled)}
        <DropdownMenuContent align="start">
          {TASK_PRIORITIES.map((priority) => (
            <DropdownMenuItem key={priority} onSelect={() => onPriority(priority)}>
              {TASK_PRIORITY_LABELS[priority]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        {menuButton("More", disabled)}
        <DropdownMenuContent align="end">
          {BULK_PICKS.map(({ kind, label }) => (
            <DropdownMenuItem key={kind} onSelect={() => onPick(kind)}>
              {label}
            </DropdownMenuItem>
          ))}
          {can("tasks.delete") ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onDelete}>
                <Trash2 /> Delete…
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
