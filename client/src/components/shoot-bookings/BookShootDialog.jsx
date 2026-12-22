import { BookShootForm } from "@/components/shoot-bookings/BookShootForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Books a shoot for the signed-in client. The form starts empty each time it opens
export function BookShootDialog({ plans, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <BookShootForm plans={plans} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
