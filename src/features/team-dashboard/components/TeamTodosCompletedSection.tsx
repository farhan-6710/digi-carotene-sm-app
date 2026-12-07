import { ChevronDown } from "lucide-react";

import { TeamTodoList } from "@/features/team-dashboard/components/TeamTodoList";
import { teamTodosCardConfig } from "@/features/team-dashboard/constants/teamTodosDirectory";
import type { TeamTodosCompletedSectionProps } from "@/features/team-dashboard/types/teamTodoForm";
import { cn } from "@/shared/lib/utils";

/** Collapsible "Completed" group under the open to-dos. */
export function TeamTodosCompletedSection({
  open,
  onToggle,
  withDivider,
  ...list
}: TeamTodosCompletedSectionProps) {
  return (
    <div className={cn(withDivider && "mt-1 border-t border-border pt-1")}>
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-1 py-2.5 text-left",
          "text-xs font-semibold tracking-wide text-muted-foreground uppercase",
          "transition-colors hover:bg-muted/40 hover:text-foreground",
        )}
        aria-expanded={open}
        onClick={onToggle}
      >
        <ChevronDown
          className={cn("size-3.5 shrink-0 transition-transform", !open && "-rotate-90")}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate">{teamTodosCardConfig.completedSectionLabel}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground normal-case tracking-normal">
          {list.todos.length}
        </span>
      </button>

      {open ? <TeamTodoList {...list} /> : null}
    </div>
  );
}
