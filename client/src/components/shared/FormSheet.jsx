import { useState } from "react";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// A form in a panel from the right, full screen on a phone, with Cancel and Save. Show it only while it is open, so that
// it starts fresh every time. It stays open while it saves, and asks before it closes with hasUnsavedChanges
export function FormSheet({
  title,
  description,
  hasUnsavedChanges,
  isSaving,
  canSave = true,
  saveLabel = "Save",
  onSave,
  onClose,
  children,
}) {
  const [isAsking, setIsAsking] = useState(false);

  const askBeforeLeaving = () => {
    if (isSaving) return;
    if (hasUnsavedChanges) setIsAsking(true);
    else onClose();
  };

  return (
    <>
      <Sheet open onOpenChange={askBeforeLeaving}>
        <SheetContent {...(description ? {} : { "aria-describedby": undefined })}>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={askBeforeLeaving} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="button" onClick={onSave} disabled={isSaving || !canSave}>
              {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
              {saveLabel}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={isAsking}
        onOpenChange={setIsAsking}
        title="Leave without saving?"
        description="What you changed here will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Leave"
        confirmVariant="destructive"
        onConfirm={onClose}
      />
    </>
  );
}
