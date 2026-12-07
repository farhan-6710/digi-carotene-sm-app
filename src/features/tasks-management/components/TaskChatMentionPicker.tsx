import { taskChatMentionRoleLabel } from "@/features/tasks-management/constants/taskChatMentionRoles";
import type { TaskChatMentionPickerProps } from "@/features/tasks-management/types/taskChatParts";
import { cn } from "@/shared/lib/utils";

export function TaskChatMentionPicker({
  activeMention,
  personOptions,
  subtaskOptions,
  highlightIndex,
  emptyPeopleMessage,
  isClientPortal,
  onPickPerson,
  onPickSubtask,
}: TaskChatMentionPickerProps) {
  if (!activeMention) return null;

  return (
    <div className="absolute inset-x-4 bottom-full z-20 mb-2 overflow-hidden rounded-xl border border-border bg-popover shadow-lg sm:inset-x-5">
      {activeMention.kind === "subtask" ? (
        subtaskOptions.length === 0 ? (
          <p className="px-3 py-2 text-xs text-muted-foreground">
            No matching subtasks.
          </p>
        ) : (
          <ul className="max-h-40 overflow-y-auto py-1">
            {subtaskOptions.map((subtask, index) => (
              <li key={subtask.id}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center px-3 py-2 text-left text-sm transition-colors",
                    index === highlightIndex
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onPickSubtask(subtask);
                  }}
                >
                  <span className="min-w-0 truncate font-medium">
                    /{subtask.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : personOptions.length === 0 ? (
        <p className="px-3 py-2 text-xs text-muted-foreground">
          {emptyPeopleMessage}
        </p>
      ) : (
        <ul className="max-h-40 overflow-y-auto py-1">
          {personOptions.map((member, index) => (
            <li key={member.id}>
              <button
                type="button"
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition-colors",
                  index === highlightIndex
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted",
                )}
                onMouseDown={(event) => {
                  event.preventDefault();
                  onPickPerson(member);
                }}
              >
                <span className="min-w-0 truncate font-medium">
                  @{member.member_name}
                </span>
                <span className="flex shrink-0 flex-wrap justify-end gap-1">
                  {member.roles.map((role) => (
                    <span
                      key={role}
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                        index === highlightIndex
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {taskChatMentionRoleLabel(role, { isClientPortal })}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
