import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";

// The title of an open task: the main heading of its page, but not of the drawer. Click to edit; Enter or leaving the field saves, Escape cancels
export function TaskTitle({ title, isDrawer, canEdit, isSaving = false, onSave }) {
  const [draft, setDraft] = useState(null);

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

  const Heading = isDrawer ? "h2" : "h1";

  return (
    <Heading className="flex items-center gap-2 section-title text-foreground" aria-busy={isSaving}>
      {canEdit ? (
        <button type="button" className="cursor-text text-left hover:underline" onClick={() => setDraft(title)}>
          {title}
        </button>
      ) : (
        title
      )}
      {isSaving ? <span role="status" aria-label="Saving title"><LoadingSpinner size="sm" /></span> : null}
    </Heading>
  );
}
