import { ChevronDown } from "lucide-react";

import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { useTaskActions } from "@/features/tasks-management/hooks/useTaskActions";
import type { TaskActionsProps } from "@/features/tasks-management/types/transitions";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";

/** The next lifecycle step as the main button; the other steps in a "More" menu. */
export function TaskActions(props: TaskActionsProps) {
  const { actions, select, isSaving, modal } = useTaskActions(props);
  const primary = actions[0] && actions[0].id !== "cancel" ? actions[0] : null;
  const rest = primary ? actions.slice(1) : actions;

  return (
    <>
      {primary ? (
        <Button type="button" size="sm" disabled={isSaving} onClick={() => select(primary)}>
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
                onSelect={() => select(action)}
                className={action.id === "cancel" ? "text-destructive focus:text-destructive" : undefined}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <TaskActionModal {...modal} />
    </>
  );
}
