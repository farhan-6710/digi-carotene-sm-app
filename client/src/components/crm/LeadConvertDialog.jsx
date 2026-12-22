import { useIsMutating } from "@tanstack/react-query";

import { LeadConvertForm } from "@/components/crm/LeadConvertForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CONVERT_LEAD } from "@/constants/crm/leadConvert";

// Turns a won lead into a client
export function LeadConvertDialog({ lead, open, onClose }) {
  const isSaving = useIsMutating({ mutationKey: CONVERT_LEAD }) > 0;

  return (
    <Dialog open={open} onOpenChange={() => !isSaving && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <LeadConvertForm lead={lead} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
