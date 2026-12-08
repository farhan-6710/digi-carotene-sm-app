import { Download, Plus } from "lucide-react";

import type { LeadsPageActionsProps } from "@/features/crm/types/leadsPageComponents";
import { Button } from "@/shared/ui/button";

/** Export and Add lead. */
export function LeadsPageActions({
  showDeleted,
  canImportExport,
  isExporting,
  exportDisabled,
  onExport,
  onAdd,
}: LeadsPageActionsProps) {
  return (
    <>
      {canImportExport && !showDeleted ? (
        <Button
          type="button"
          variant="outline"
          disabled={isExporting || exportDisabled}
          onClick={onExport}
        >
          <Download aria-hidden="true" />
          Export
        </Button>
      ) : null}
      {!showDeleted ? (
        <Button type="button" onClick={onAdd}>
          <Plus aria-hidden="true" />
          Add lead
        </Button>
      ) : null}
    </>
  );
}
