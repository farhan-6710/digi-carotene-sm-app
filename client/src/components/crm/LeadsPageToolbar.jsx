import { ArrowLeft, Trash2 } from "lucide-react";

import { LeadsBulkBar } from "@/components/crm/LeadsBulkBar";
import { LeadsFilterBar } from "@/components/crm/LeadsFilterBar";
import { LeadsStatusStrip } from "@/components/crm/LeadsStatusStrip";
import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStatusChips";
import { statusChipFor } from "@/utils/crm/leadSummaryUtils";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { Button } from "@/components/ui/button";

/** Status strip (also the status filter), the filter row, then the bulk bar. View tools live in the list header. */
export function LeadsPageToolbar({ page, bulk, exporter }) {
  const { canCrm } = usePermissions();

  const selectStatus = (status) => {
    if (status === "deleted") {
      page.setShowDeleted(true);
      return;
    }
    // One URL write: leaving the Deleted view also resets the filters.
    if (page.showDeleted) page.applyView(`stage=${LEAD_STATUS_STAGES[status].join(",")}`);
    else page.setFilters({ stages: LEAD_STATUS_STAGES[status] });
  };

  return (
    <>
      {page.showDeleted ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Trash2 className="size-4" aria-hidden="true" />
            Deleted leads. Select some to restore them.
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => selectStatus("active")}>
            <ArrowLeft aria-hidden="true" />
            Back to leads
          </Button>
        </div>
      ) : page.query.error ? null : page.query.isLoading && page.query.leads.length === 0 ? (
        <LoadingSkeleton>
          <LeadsStatusStrip leads={[]} />
        </LoadingSkeleton>
      ) : (
        <LeadsStatusStrip leads={page.query.leads} active={statusChipFor(page.filters.stages)} onSelect={selectStatus} />
      )}
      {!page.showDeleted ? (
        <LeadsFilterBar
          filters={page.filters}
          onChange={page.setFilters}
          onClear={page.clearFilters}
          ownerOptions={page.ownerOptions}
          activeCount={page.activeCount}
          isLoading={page.members.isLoading}
          showSort={false}
        />
      ) : null}

      {page.selection.selectedIds.length > 0 ? (
        <LeadsBulkBar
          count={page.selection.selectedIds.length}
          matchingCount={page.filtered.length}
          allRenderedSelected={page.selection.allRenderedSelected}
          allMatchingSelected={page.selection.allMatchingSelected}
          onSelectAllMatching={page.selection.selectAllMatching}
          onClear={page.selection.clear}
          ownerOptions={page.members.ownerOptions}
          canReassign={canCrm("reassignLeads")}
          canDelete={canCrm("deleteLeads")}
          canExport={exporter.canExport}
          showDeleted={page.showDeleted}
          isWorking={bulk.isWorking || exporter.isExporting}
          onStage={bulk.requestStage}
          onAssign={bulk.requestAssign}
          onTag={bulk.openTag}
          onExport={() => void exporter.exportLeads(page.selectedLeads)}
          onDelete={bulk.requestDelete}
          onRestore={() => void bulk.restore()}
        />
      ) : null}
    </>
  );
}
