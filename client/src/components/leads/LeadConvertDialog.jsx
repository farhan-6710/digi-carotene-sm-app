import { useIsMutating } from "@tanstack/react-query";

import { LeadConvertForm } from "@/components/leads/LeadConvertForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Turns a won lead into a client
export function LeadConvertDialog({ lead, open, onClose }) {
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={() => !isSaving && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <LeadConvertForm lead={lead} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
