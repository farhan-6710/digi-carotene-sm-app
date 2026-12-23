import { Undo2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// Undo and Save of a settings card. Both are always there, so nothing below them moves after a change.
// On a phone Undo is only its icon, so both fit next to the title
export function SaveSettingsButtons({ hasUnsavedChanges, isSaving, onSave, onUndo }) {
  return (
    <>
      <Button type="button" variant="outline" size="sm" disabled={!hasUnsavedChanges || isSaving} onClick={onUndo}>
        <Undo2 className="sm:hidden" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Undo changes</span>
      </Button>
      <Button type="button" size="sm" disabled={!hasUnsavedChanges || isSaving} onClick={onSave}>
        {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Save
      </Button>
    </>
  );
}
