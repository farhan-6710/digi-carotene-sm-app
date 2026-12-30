import { useIsMutating } from "@tanstack/react-query";

import { LeadImportSteps } from "@/components/leads/LeadImportSteps";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { IMPORT_LEADS } from "@/constants/leads/leadImport";

// Imports leads from a file. It can't be closed while it runs. Show it only while it is open, so it starts again each time
export function LeadImportSheet({ existingLeads, onClose }) {
  const isImporting = useIsMutating({ mutationKey: IMPORT_LEADS }) > 0;

  return (
    <Sheet open onOpenChange={() => !isImporting && onClose()}>
      <SheetContent className="data-[side=right]:sm:max-w-2xl">
        <LeadImportSteps existingLeads={existingLeads} onClose={onClose} />
      </SheetContent>
    </Sheet>
  );
}
