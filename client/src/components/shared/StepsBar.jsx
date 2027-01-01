import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const CIRCLE_CLASS = "grid size-5 shrink-0 place-items-center rounded-full";

// The circle of one step: a check when it is behind, a dot for the step it is on, empty for what comes later
function StepCircle({ isPast, isCurrent, isFinished, isWaiting, needsYou }) {
  if (isPast || isFinished) {
    return (
      <span className={cn(CIRCLE_CLASS, isFinished ? "bg-success text-card" : "bg-primary text-primary-foreground")}>
        <Check className="size-3" strokeWidth={3} />
      </span>
    );
  }
  if (!isCurrent) return <span className={cn(CIRCLE_CLASS, "border-2 border-track")} />;

  const color = needsYou ? "border-warning text-warning" : "border-primary text-primary";
  return (
    <span className={cn(CIRCLE_CLASS, "border-2", color, isWaiting && !needsYou && "border-primary/45")}>
      <span className="size-2 rounded-full bg-current" />
    </span>
  );
}

// How far something is, as named steps over the full width. names: one for each step. done: how many are reached.
// isWaiting: the next step waits for somebody. needsYou: it waits for the person looking, so it is amber.
// currentName: other words for the step it is on, such as "Blocked"
export function StepsBar({ names, done, isWaiting = false, needsYou = false, currentName }) {
  const current = isWaiting ? done : done - 1;
  const isFinished = done === names.length;

  return (
    <ol className="flex">
      {names.map((name, index) => {
        const isCurrent = index === current;
        const isPast = index < current;
        return (
          <li key={name} aria-current={isCurrent ? "step" : undefined} className="group min-w-0 flex-1 last:grow-0 last:basis-auto">
            <span aria-hidden="true" className="flex items-center">
              <StepCircle
                isPast={isPast}
                isCurrent={isCurrent}
                isFinished={isFinished}
                isWaiting={isWaiting}
                needsYou={needsYou}
              />
              <span
                className={cn(
                  "mx-1.5 h-0.5 flex-1 rounded-full bg-track group-last:hidden",
                  isPast && "bg-primary",
                  isFinished && "bg-success",
                )}
              />
            </span>
            <span
              className={cn(
                "mt-1.5 block pr-2 text-xs wrap-anywhere group-last:pr-0",
                isCurrent ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {isCurrent ? (currentName ?? name) : name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
