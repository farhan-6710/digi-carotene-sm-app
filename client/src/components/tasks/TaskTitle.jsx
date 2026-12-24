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
    <Heading className="flex min-h-10 min-w-0 items-center gap-2 page-title" aria-busy={isSaving}>
      {canEdit ? (
        <button type="button" title="Click to rename" className="cursor-text rounded-md text-left wrap-anywhere outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary" onClick={() => setDraft(title)}>
          {title}
        </button>
      ) : (
        title
      )}
      {isSaving ? <span role="status" aria-label="Saving title"><LoadingSpinner size="sm" /></span> : null}
    </Heading>
  );
}
