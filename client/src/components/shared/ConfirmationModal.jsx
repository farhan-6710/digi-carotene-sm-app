import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from "@/components/ui/dialog";

// Asks before something happens. To delete or remove something, use DeleteConfirmationModal.
// icon: from lucide-react. It stays open while `loading`. children: fields that belong to the question
export function ConfirmationModal({
  open,
  onOpenChange,
  icon: Icon,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmVariant = "primary",
  loading = false,
  children,
  onConfirm,
}) {
  const changeOpen = (isOpen) => {
    if (!loading) onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={false}>
        <div className="flex gap-3">
          <DialogIcon>
            <Icon />
          </DialogIcon>
          <DialogHeader className="flex-1">
            <DialogTitle className="pr-0">{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
        </div>
        {children ? <div className="space-y-3">{children}</div> : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={loading}>
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button type="button" variant={confirmVariant} onClick={() => onConfirm()} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
