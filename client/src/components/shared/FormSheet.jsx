import { useState } from "react";
import { useIsPresent } from "framer-motion";

import { AskBeforeLeaving } from "@/components/shared/AskBeforeLeaving";
import { LeaveDialog } from "@/components/shared/LeaveDialog";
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
  const isOpen = useIsPresent(); // false while the closing animation plays

  const askBeforeLeaving = () => {
    if (isSaving) return;
    if (hasUnsavedChanges) setIsAsking(true);
    else onClose();
  };

  const save = (event) => {
    event.preventDefault();
    if (isOpen) onSave();
  };

  return (
    <>
      <Sheet open onOpenChange={askBeforeLeaving}>
        <SheetContent {...(description ? {} : { "aria-describedby": undefined })}>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
          </SheetHeader>
          {/* A real form, so that Enter in a field saves. noValidate: the server checks the values */}
          <form noValidate onSubmit={save} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
            <SheetFooter>
              <Button type="button" variant="outline" onClick={askBeforeLeaving} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving || !canSave}>
                {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
                {saveLabel}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      <LeaveDialog open={isAsking} onStay={() => setIsAsking(false)} onLeave={onClose} />
      <AskBeforeLeaving hasUnsavedChanges={hasUnsavedChanges && !isSaving && isOpen} />
    </>
  );
}
