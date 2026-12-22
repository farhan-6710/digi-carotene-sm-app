import { EditShootForm } from "@/components/shoot-bookings/EditShootForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Edits a shoot, for the team. booking: null until the first one is picked
export function EditShootDialog({ booking, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        {booking ? <EditShootForm key={booking.id} booking={booking} onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
