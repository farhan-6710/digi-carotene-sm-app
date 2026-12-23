import { useIsMutating } from "@tanstack/react-query";

import { BookShootForm } from "@/components/shoot-bookings/BookShootForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Books a shoot for the signed-in client. The form starts empty each time it opens
export function BookShootDialog({ plans, open, onOpenChange }) {
  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <BookShootForm plans={plans} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
