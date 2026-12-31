import { CalendarClock, Pencil } from "lucide-react";
import { Link } from "react-router";

import { PersonName } from "@/components/shared/PersonName";
import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { StepsBar } from "@/components/shared/StepsBar";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskMenu } from "@/components/tasks/open-task/TaskMenu";
import { TaskNextStep } from "@/components/tasks/open-task/TaskNextStep";
import { TaskPriorityMenu } from "@/components/tasks/open-task/TaskPriorityMenu";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskTitle } from "@/components/tasks/open-task/TaskTitle";
import { Button } from "@/components/ui/button";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEP_NAMES, TASK_STEPS } from "@/constants/tasks/taskSteps";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { useQuickTaskEdit } from "@/hooks/tasks/useQuickTaskEdit";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { isReviewer } from "@/utils/dashboard/waitingTasks";

// The top card of an open task or subtask: what it is, who does it until when, how far it is and what comes next
export function TaskHero({ task, isDrawer, reviewerName, buildPath, onEdit, onDeleted }) {
  const { organisation_name } = useOrganisation();
  usePageInfo(task.title, { siteName: organisation_name });

  const { teamMemberId, canEditTask } = useTaskAccess();
  const canEdit = canEditTask(task);
  const quickEdit = useQuickTaskEdit(task);
  const { saving, isSaving, save } = quickEdit;
  const needsYou = isReviewer(task, teamMemberId);

  return (
    <DetailHero
      eyebrow={
        task.parent ? (
          <>
            {task.key} · Subtask of{" "}
            <Link to={buildPath(task.parent)} className="text-primary hover:underline">
              {task.parent.title}
            </Link>
          </>
        ) : (
          `${task.key} · ${task.projects?.project_name ?? "No project"}`
        )
      }
      title={
        <TaskTitle
          isDrawer={isDrawer}
          title={saving.title ?? task.title}
          canEdit={canEdit && !isSaving}
          isSaving={Boolean(saving.title)}
          onSave={(title) => save({ title }, { title: task.title })}
        />
      }
      facts={
        <>
          <DetailFact label="Assignee">
            {task.assignees.length > 0 ? (
              <span className="flex flex-wrap gap-x-4 gap-y-1.5">
                {task.assignees.map((row) => (
                  <PersonName key={row.team_member_id} name={row.team_member.member_name} />
                ))}
              </span>
            ) : (
              <span className="text-muted-foreground">Nobody yet</span>
            )}
          </DetailFact>
          <DetailFact icon={CalendarClock} label="Due date">
            <TaskDueText task={task} />
          </DetailFact>
          <DetailFact label="Priority">
            {canEdit ? <TaskPriorityMenu task={task} quickEdit={quickEdit} /> : <TaskPriorityText priority={task.priority} />}
          </DetailFact>
        </>
      }
      actions={
        <>
          {canEdit ? (
            <Button type="button" variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Edit</span>
            </Button>
          ) : null}
          <TaskMenu task={task} onDeleted={onDeleted} />
        </>
      }
      needsYou={needsYou}
      nextStep={<TaskNextStep task={task} reviewerName={reviewerName} />}
    >
      {task.status === "cancelled" ? null : (
        <StepsBar
          names={TASK_STEP_NAMES}
          currentName={TASK_STATUS_LABELS[task.status]}
          done={TASK_STEPS[task.status].done}
          isWaiting={TASK_STEPS[task.status].isWaiting}
          needsYou={needsYou}
        />
      )}
    </DetailHero>
  );
}
