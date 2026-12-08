import { useState } from "react";

import type { LeadTimelineNoteEditorProps } from "@/features/crm/types/timelineComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Inline editor for a note on the timeline. */
export function LeadTimelineNoteEditor({ initial, isSaving, onSave, onDone }: LeadTimelineNoteEditorProps) {
  const [draft, setDraft] = useState(initial);

  return (
    <div className="space-y-2">
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        disabled={isSaving}
        aria-label="Edit note"
        className={cn(formFieldClassName, "mt-0 min-h-20 resize-none")}
      />
      <div className="flex gap-2">
        <Button size="sm" disabled={isSaving || !draft.trim()} onClick={async () => (await onSave(draft)) && onDone()}>
          Save
        </Button>
        <Button size="sm" variant="outline" disabled={isSaving} onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
