import { useIsMutating } from "@tanstack/react-query";

import { LeadImportSteps } from "@/components/leads/LeadImportSteps";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { IMPORT_LEADS } from "@/constants/crm/leadImport";

// Imports leads from a file. It can't be closed while it runs, and starts again each time it opens
export function LeadImportDialog({ open, onOpenChange, existingLeads }) {
  const isImporting = useIsMutating({ mutationKey: IMPORT_LEADS }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isImporting && onOpenChange(isOpen)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <LeadImportSteps existingLeads={existingLeads} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
