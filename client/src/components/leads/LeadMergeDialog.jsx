import { useIsMutating } from "@tanstack/react-query";

import { LeadMergeForm } from "@/components/leads/LeadMergeForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Merges another lead into this one
export function LeadMergeDialog({ lead, open, onOpenChange }) {
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <LeadMergeForm lead={lead} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
