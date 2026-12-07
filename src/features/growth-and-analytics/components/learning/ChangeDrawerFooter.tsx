import type { ChangeDrawerFooterProps } from "@/features/growth-and-analytics/types/learningComponents";
import { Button } from "@/shared/ui/button";
import { SheetFooter } from "@/shared/ui/sheet";

/** Cancel / save buttons at the bottom of the campaign change drawers. */
export function ChangeDrawerFooter({ onCancel, onSave, saveLabel }: ChangeDrawerFooterProps) {
  return (
    <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
      <Button
        type="button"
        variant="outline"
        className="rounded-full"
        onClick={onCancel}
      >
        Cancel
      </Button>
      <Button type="button" className="rounded-full" onClick={onSave}>
        {saveLabel}
      </Button>
    </SheetFooter>
  );
}
