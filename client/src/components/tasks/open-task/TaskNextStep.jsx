import { Ellipsis } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ChangeTaskStatusDialogs } from "@/components/tasks/change-task/ChangeTaskStatusDialogs";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { getNextStepText } from "@/utils/tasks/taskNextStep";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

// The steps that have no button of their own
function OtherStepsMenu({ steps, isSaving, onChoose }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon" disabled={isSaving} aria-label="Other steps">
          <Ellipsis aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {steps.map((step) => (
          <DropdownMenuItem
            key={step.id}
            onSelect={() => onChoose(step)}
            className={step.id === "cancel" ? "text-destructive focus:text-destructive" : undefined}
          >
            {step.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// What has to happen next with a task, with one main button. It is the last row of the top card
export function TaskNextStep({ task, reviewerName }) {
  const { teamMemberId, managesTask } = useTaskAccess();
  const status = useChangeTaskStatus();
  const { isSaving } = status;

  // The first two steps are buttons. "Cancel task" is always one of the others: one is a button too, more are in a menu
  const steps = availableTaskActions(task, { teamMemberId, isManager: managesTask(task) });
  const [mainStep, secondStep] = steps.filter((step) => step.id !== "cancel");
  const otherSteps = steps.filter((step) => step !== mainStep && step !== secondStep);
  const outlineSteps = [secondStep, otherSteps.length === 1 ? otherSteps[0] : null].filter(Boolean);
  const changeStatus = (step) => status.changeStatus(task, step);

  return (
    <section
      aria-label="Next step"
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3"
    >
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-semibold wrap-anywhere">{getNextStepText(task, { teamMemberId, reviewerName })}</p>
      </div>
      {steps.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {mainStep ? (
            <Button
              type="button"
              variant={task.status === "done" ? "outline" : "primary"}
              disabled={isSaving}
              aria-busy={isSaving}
              onClick={() => changeStatus(mainStep)}
            >
              {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
              {mainStep.label}
            </Button>
          ) : null}
          {outlineSteps.map((step) => (
            <Button
              key={step.id}
              type="button"
              variant="outline"
              className={step.id === "cancel" ? "text-destructive" : undefined}
              disabled={isSaving}
              onClick={() => changeStatus(step)}
            >
              {step.label}
            </Button>
          ))}
          {otherSteps.length > 1 ? <OtherStepsMenu steps={otherSteps} isSaving={isSaving} onChoose={changeStatus} /> : null}
        </div>
      ) : null}
      <ChangeTaskStatusDialogs status={status} />
    </section>
  );
}
