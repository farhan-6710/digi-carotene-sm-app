import { Download, Plus, Trash2, Upload } from "lucide-react";

import { LeadsViewToggle } from "@/features/crm/components/LeadsViewToggle";
import type { LeadsPageActionsProps } from "@/features/crm/types/leadsPageComponents";
import { Button } from "@/shared/ui/button";

/** View toggle, Deleted, Import, Export and Add lead. */
export function LeadsPageActions({
  view,
  onViewChange,
  showDeleted,
  onShowDeletedChange,
  canDelete,
  canImportExport,
  isExporting,
  exportDisabled,
  onImport,
  onExport,
  onAdd,
}: LeadsPageActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <LeadsViewToggle view={view} onChange={onViewChange} />
      {canDelete ? (
        <Button
          type="button"
          variant={showDeleted ? "secondary" : "outline"}
          className="rounded-full"
          onClick={() => onShowDeletedChange(!showDeleted)}
        >
          <Trash2 className="size-4" aria-hidden="true" />
          {showDeleted ? "Back to leads" : "Deleted"}
        </Button>
      ) : null}
      {canImportExport && !showDeleted ? (
        <>
          <Button type="button" variant="outline" className="rounded-full" onClick={onImport}>
            <Upload className="size-4" aria-hidden="true" />
            Import
          </Button>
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
        </>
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
