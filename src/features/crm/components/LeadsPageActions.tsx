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
    <div className="flex flex-wrap gap-2">
      {canImportExport && !showDeleted ? (
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          disabled={isExporting || exportDisabled}
          onClick={onExport}
        >
          <Download className="size-4" aria-hidden="true" />
          Export
        </Button>
      ) : null}
      {!showDeleted ? (
        <Button type="button" className="rounded-full" onClick={onAdd}>
          <Plus className="size-4" aria-hidden="true" />
          Add lead
        </Button>
      ) : null}
    </div>
  );
}
