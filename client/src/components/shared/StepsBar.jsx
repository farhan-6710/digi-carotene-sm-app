import { cn } from "@/lib/utils";

function getStepColor({ isDone, isCurrent, needsYou }) {
  if (isDone) return "bg-primary";
  if (!isCurrent) return "bg-track";
  return needsYou ? "bg-warning" : "bg-primary/45";
}

// How far something is, as named steps over the full width. names: one for each step. done: how many are filled.
// isWaiting: the next step waits for somebody. needsYou: it waits for the person looking, so it is amber.
// currentName: other words for the step it is on, such as "Blocked"
export function StepsBar({ names, done, isWaiting = false, needsYou = false, currentName }) {
  const current = isWaiting ? done : done - 1;

  return (
    <ol className="flex gap-1">
      {names.map((name, index) => {
        const isCurrent = index === current;
        const color = getStepColor({ isDone: index < done, isCurrent, needsYou });
        return (
          <li key={name} aria-current={isCurrent ? "step" : undefined} className="group min-w-0 flex-1 space-y-1.5">
            <span
              aria-hidden="true"
              className={cn("block h-1.5 group-first:rounded-l-full group-last:rounded-r-full", color)}
            />
            <span className={cn("block text-xs wrap-anywhere", isCurrent ? "font-semibold" : "text-muted-foreground")}>
              {isCurrent ? (currentName ?? name) : name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
