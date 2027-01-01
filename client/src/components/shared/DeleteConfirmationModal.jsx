import { Trash2 } from "lucide-react";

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

// Asks before something is deleted or removed: a red trash icon in the middle and two equally wide buttons.
// It stays open while `loading`. canConfirm: false while something in it is not filled in yet
export function DeleteConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  canConfirm = true,
  children,
  onConfirm,
}) {
  const changeOpen = (isOpen) => {
    if (!loading) onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={false}>
        <div className="flex flex-col items-center gap-3 text-center">
          <DialogIcon className="bg-destructive/10 text-destructive">
            <Trash2 />
          </DialogIcon>
          <DialogHeader>
            <DialogTitle className="pr-0">{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
        </div>
        {children ? <div className="space-y-3">{children}</div> : null}
        {/* Next to each other, also on a phone. Names that are too long for that stand below each other */}
        <DialogFooter className="flex-row flex-wrap-reverse *:flex-1">
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={loading}>
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button type="button" variant="destructive" onClick={() => onConfirm()} disabled={loading || !canConfirm}>
            {loading ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
