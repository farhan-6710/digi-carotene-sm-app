import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { countLeads } from "@/utils/leads/leadFormats";

// Asks for a tag to add to the selected leads. Show it only while it is open, so it starts empty
export function LeadTagDialog({ count, isSaving, onCancel, onConfirm }) {
  const [tag, setTag] = useState("");

  return (
    <Dialog open onOpenChange={() => !isSaving && onCancel()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add tag to {countLeads(count)}</DialogTitle>
          <DialogDescription>Leads that already have this tag are left as they are.</DialogDescription>
        </DialogHeader>
        <label className={FIELD_LABEL_CLASS}>
          Tag
          <Input className="mt-2" value={tag} onChange={(event) => setTag(event.target.value)} placeholder="diwali-offer" disabled={isSaving} autoFocus />
        </label>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !tag.trim()} onClick={() => onConfirm(tag.trim())}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Add tag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
