import { useIsMutating } from "@tanstack/react-query";

import { LeadForm } from "@/components/crm/LeadForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_LEAD } from "@/constants/crm/leadFormOptions";

// Adds or edits a lead. lead: null adds a new one
export function LeadDialog({ lead, open, onOpenChange, onSaved }) {
  // Closing while it saves would hide what happened to the lead
  const isSaving = useIsMutating({ mutationKey: SAVE_LEAD }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        {/* key: another lead starts with a fresh form */}
        <LeadForm key={lead?.id ?? "new"} lead={lead} onClose={() => onOpenChange(false)} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}
