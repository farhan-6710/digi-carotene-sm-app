import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// Save and Undo of a settings card. Undo is only there while something is not saved
export function SaveSettingsButtons({ hasUnsavedChanges, isSaving, onSave, onUndo }) {
  return (
    <>
      {hasUnsavedChanges ? (
        <Button type="button" variant="outline" size="sm" disabled={isSaving} onClick={onUndo}>
          Undo changes
        </Button>
      ) : null}
      <Button type="button" size="sm" disabled={!hasUnsavedChanges || isSaving} onClick={onSave}>
        {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Save
      </Button>
    </>
  );
}
