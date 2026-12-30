import { CalendarClock } from "lucide-react";

import { ClientTaskDue } from "@/components/client-portal/ClientTaskDue";
import { PersonName } from "@/components/shared/PersonName";
import { RecordFact } from "@/components/shared/DetailFact";
import { RecordHero } from "@/components/shared/DetailHero";
import { StepsBar } from "@/components/shared/StepsBar";
import { CLIENT_TASK_STEP_NAMES, getClientNextStepText, getClientTaskStatus } from "@/utils/client-portal/clientTasks";

// The top card of a task or subtask for a client: what it is, who does it until when, how far it is, and in orange
// what the team needs from them. answerButton: the way to answer
export function ClientTaskHero({ task, back, eyebrow, answerButton }) {
  const { label, done, isWaiting, needsYou } = getClientTaskStatus(task);

  return (
    <RecordHero
      back={back}
      eyebrow={eyebrow}
      title={task.title}
      facts={
        <>
          {task.assignees.length > 0 ? (
            <RecordFact label="Assignee">
              <span className="flex flex-wrap gap-x-4 gap-y-1.5">
                {task.assignees.map((row) => (
                  <PersonName key={row.team_member_id} name={row.team_member.member_name} />
                ))}
              </span>
            </RecordFact>
          ) : null}
          {task.eta_date ? (
            <RecordFact icon={CalendarClock} label="Due date">
              <ClientTaskDue task={task} />
            </RecordFact>
          ) : null}
        </>
      }
      needsYou={needsYou}
      nextStep={
        <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1 basis-60">
            <h2 className={needsYou ? "font-semibold text-attention-text" : "text-xs text-muted-foreground"}>
              {needsYou ? "This waits for you" : "Next step"}
            </h2>
            <p className="mt-0.5 font-medium whitespace-pre-wrap wrap-anywhere">{getClientNextStepText(task)}</p>
          </div>
          {needsYou ? answerButton : null}
        </section>
      }
    >
      {task.status === "cancelled" ? null : (
        <StepsBar names={CLIENT_TASK_STEP_NAMES} currentName={label} done={done} isWaiting={isWaiting} needsYou={needsYou} />
      )}
    </RecordHero>
  );
}
