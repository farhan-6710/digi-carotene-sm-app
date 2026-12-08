import { useState } from "react";

import type { LeadComposerNoteFormProps } from "@/features/crm/types/timelineComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function LeadComposerNoteForm({ isSaving = false, onSubmit }: LeadComposerNoteFormProps) {
  const [body, setBody] = useState("");
  const canSave = !isSaving && Boolean(body.trim());
  const save = async () => {
    if (canSave && (await onSubmit(body))) setBody("");
  };

  return (
    <div className="space-y-3">
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void save();
        }}
        placeholder="What happened? What did they ask for?"
        disabled={isSaving}
        aria-label="Note"
        className={cn(formFieldClassName, "min-h-20 resize-none")}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="hidden text-xs text-muted-foreground sm:block">Ctrl / ⌘ + Enter to save</p>
        <Button type="button" className="ml-auto" disabled={!canSave} onClick={() => void save()}>
          Add note
        </Button>
      </div>
    </div>
  );
}
