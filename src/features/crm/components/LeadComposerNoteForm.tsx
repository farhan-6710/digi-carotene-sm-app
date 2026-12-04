import { useState } from "react";

import type { LeadComposerNoteFormProps } from "@/features/crm/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function LeadComposerNoteForm({ isSaving = false, onSubmit }: LeadComposerNoteFormProps) {
  const [body, setBody] = useState("");

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-muted-foreground">
        Note
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="What happened? What did they ask for?"
          disabled={isSaving}
          className={cn(formFieldClassName, "min-h-24 resize-none")}
        />
      </label>
      <div className="flex justify-end">
        <Button
          type="button"
          disabled={isSaving || !body.trim()}
          onClick={async () => {
            if (await onSubmit(body)) setBody("");
          }}
        >
          Add note
        </Button>
      </div>
    </div>
  );
}
