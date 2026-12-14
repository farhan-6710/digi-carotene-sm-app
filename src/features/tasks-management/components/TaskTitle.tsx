import { useState } from "react";

import type { TaskTitleProps } from "@/features/tasks-management/types/taskView";
import { Input } from "@/shared/ui/input";

/** Click to edit; Enter or leaving the field saves, Escape cancels. */
export function TaskTitle({ title, canEdit, onSave }: TaskTitleProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const finish = () => {
    const next = draft?.trim();
    setDraft(null);
    if (next && next !== title) onSave(next);
  };

  if (draft !== null) {
    return (
      <Input
        autoFocus
        aria-label="Task title"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={finish}
        onKeyDown={(event) => {
          if (event.key === "Enter") finish();
          if (event.key !== "Escape") return;
          event.stopPropagation();
          setDraft(null);
        }}
      />
    );
  }

  return (
    <h2 className="text-lg font-semibold text-foreground">
      {canEdit ? (
        <button type="button" className="cursor-text text-left hover:underline" onClick={() => setDraft(title)}>
          {title}
        </button>
      ) : (
        title
      )}
    </h2>
  );
}
