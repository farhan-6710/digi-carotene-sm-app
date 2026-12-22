import { useIsMutating } from "@tanstack/react-query";

import { LeadMergeForm } from "@/components/crm/LeadMergeForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MERGE_LEADS } from "@/constants/crm/leadMergeFields";

// Merges another lead into this one
export function LeadMergeDialog({ lead, open, onOpenChange, onMerged }) {
  const isSaving = useIsMutating({ mutationKey: MERGE_LEADS }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <LeadMergeForm lead={lead} onClose={() => onOpenChange(false)} onMerged={onMerged} />
      </DialogContent>
    </Dialog>
  );
}
