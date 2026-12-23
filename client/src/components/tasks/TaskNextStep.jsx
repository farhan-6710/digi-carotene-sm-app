import { Ellipsis } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { cn } from "@/lib/utils";
import { isReviewer } from "@/utils/dashboard/waitingTasks";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { getNextStepText } from "@/utils/tasks/taskNextStep";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

// What has to happen next with a task, with one main button. Orange when it waits for the review of the person looking
export function TaskNextStep({ task, reviewerName }) {
  const { teamRole, teamMemberId } = useAuth();
  const status = useChangeTaskStatus();
  const { isSaving } = status;
  const isManager = isAdminOrManagerRole(teamRole) || task.projects?.manager_id === teamMemberId;

  // The first two steps are buttons. The others, and always "Cancel task", are in the menu
  const actions = availableTaskActions(task, { teamMemberId, isManager });
  const [mainStep, secondStep] = actions.filter((action) => action.id !== "cancel");
  const otherSteps = actions.filter((action) => action !== mainStep && action !== secondStep);

  return (
    <section
      aria-label="Next step"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 raised-card p-4 sm:px-5",
        isReviewer(task, teamMemberId) && "border-attention-line [--face:var(--attention-soft)]",
      )}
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
          {otherSteps.length > 0 ? (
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
