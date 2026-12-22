import { ChevronDown, Loader2 } from "lucide-react";

import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// The next step of a task as the main button, and the other steps in a "More" menu. onChanged: loads the open task again
export function TaskActions({ task, projectManagerId, onChanged }) {
  const { teamRole, teamMemberId } = useAuth();
  const status = useChangeTaskStatus(onChanged);
  const { isSaving } = status;
  const isManager = isAdminOrManagerRole(teamRole) || projectManagerId === teamMemberId;
  const actions = availableTaskActions(task, { teamMemberId, isManager });
  const primary = actions[0] && actions[0].id !== "cancel" ? actions[0] : null;
  const rest = primary ? actions.slice(1) : actions;

  return (
    <>
      {primary ? (
        <Button type="button" size="sm" disabled={isSaving} aria-busy={isSaving} onClick={() => status.changeStatus(task, primary)}>
          {isSaving ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
          {primary.label}
        </Button>
      ) : null}
      {rest.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm" disabled={isSaving}>
              {primary ? "More" : "Actions"} <ChevronDown className="size-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {rest.map((action) => (
              <DropdownMenuItem
                key={action.id}
                onSelect={() => status.changeStatus(task, action)}
                className={action.id === "cancel" ? "text-destructive focus:text-destructive" : undefined}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <ChangeTaskStatusDialogs status={status} />
    </>
  );
}
