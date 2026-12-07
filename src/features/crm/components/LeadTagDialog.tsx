import { useState } from "react";

import type { LeadTagDialogProps } from "@/features/crm/types/boardImportComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";

export function LeadTagDialog({ open, count, isSaving, onCancel, onConfirm }: LeadTagDialogProps) {
  const [tag, setTag] = useState("");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || isSaving) return;
        setTag("");
        onCancel();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add tag to {count} lead{count === 1 ? "" : "s"}</DialogTitle>
          <DialogDescription>Leads that already have this tag are left as they are.</DialogDescription>
        </DialogHeader>
        <label className="block text-xs font-semibold text-muted-foreground">
          Tag
          <Input className="mt-2" value={tag} onChange={(event) => setTag(event.target.value)} placeholder="diwali-offer" autoFocus />
        </label>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving || !tag.trim()}
            onClick={() => {
              onConfirm(tag.trim());
              setTag("");
            }}
          >
            Add tag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
