import { useIsMutating } from "@tanstack/react-query";

import { EditShootForm } from "@/components/shoot-bookings/EditShootForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Edits a shoot, for the team. booking: null until the first one is picked
export function EditShootDialog({ booking, open, onOpenChange }) {
  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        {booking ? <EditShootForm key={booking.id} booking={booking} onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
