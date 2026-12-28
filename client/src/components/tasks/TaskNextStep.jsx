import { Ellipsis } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { getNextStepText } from "@/utils/tasks/taskNextStep";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

// What has to happen next with a task, with one main button. It is the last row of the top card
export function TaskNextStep({ task, reviewerName }) {
  const { teamMemberId, managesTask } = useTaskAccess();
  const status = useChangeTaskStatus();
  const { isSaving } = status;

  // The first two steps are buttons. "Cancel task" is always one of the others: one is a button too, more are in a menu
  const actions = availableTaskActions(task, { teamMemberId, isManager: managesTask(task) });
  const [mainStep, secondStep] = actions.filter((action) => action.id !== "cancel");
  const otherSteps = actions.filter((action) => action !== mainStep && action !== secondStep);

  return (
    <section
      aria-label="Next step"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3"
    >
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-medium wrap-anywhere">{getNextStepText(task, { teamMemberId, reviewerName })}</p>
      </div>
      {actions.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {mainStep ? (
            <Button type="button" variant={task.status === "done" ? "outline" : "accent"} disabled={isSaving} aria-busy={isSaving} onClick={() => status.changeStatus(task, mainStep)}>
              {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
              {mainStep.label}
            </Button>
          ) : null}
          {secondStep ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => status.changeStatus(task, secondStep)}>
              {secondStep.label}
            </Button>
          ) : null}
          {otherSteps.length === 1 ? (
            <Button
              type="button"
              variant="outline"
              className={otherSteps[0].id === "cancel" ? "text-destructive" : undefined}
              disabled={isSaving}
              onClick={() => status.changeStatus(task, otherSteps[0])}
            >
              {otherSteps[0].label}
            </Button>
          ) : null}
          {otherSteps.length > 1 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="icon" disabled={isSaving} aria-label="Other steps">
                  <Ellipsis aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {otherSteps.map((action) => (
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
        </div>
      ) : null}
      <ChangeTaskStatusDialogs status={status} />
    </section>
  );
}
