import { CrmChips } from "@/features/crm/components/CrmChips";
import { LeadColumnsChooser } from "@/features/crm/components/LeadColumnsChooser";
import { LeadSavedViewsMenu } from "@/features/crm/components/LeadSavedViewsMenu";
import { LeadsBulkBar } from "@/features/crm/components/LeadsBulkBar";
import { LeadsFilterBar } from "@/features/crm/components/LeadsFilterBar";
import { LeadsSummaryCards } from "@/features/crm/components/LeadsSummaryCards";
import { DELETED_CHIP, LEAD_STATUS_CHIPS, LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import type { LeadsPageToolbarProps } from "@/features/crm/types/leadsPageComponents";
import type { LeadStatusChip } from "@/features/crm/types/summaryComponents";
import { statusChipFor } from "@/features/crm/utils/leadSummaryUtils";
import { Phantom } from "@/shared/components/Phantom";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Filters with saved views and columns, then the bulk bar when leads are selected. */
export function LeadsPageToolbar({ page, views, bulk, exporter }: LeadsPageToolbarProps) {
  const { canCrm } = usePermissions();

  const selectStatus = (status: LeadStatusChip) => {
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
      {page.showDeleted || page.query.error ? null : page.query.isLoading && page.query.leads.length === 0 ? (
        <Phantom>
          <LeadsSummaryCards leads={[]} />
        </Phantom>
      ) : (
        <LeadsSummaryCards leads={page.query.leads} onSelect={selectStatus} />
      )}
      <CrmChips
        label="Lead status"
        options={canCrm("deleteLeads") ? [...LEAD_STATUS_CHIPS, DELETED_CHIP] : LEAD_STATUS_CHIPS}
        value={page.showDeleted ? "deleted" : statusChipFor(page.filters.stages)}
        onChange={selectStatus}
      />
      {!page.showDeleted ? (
        <LeadsFilterBar
          filters={page.filters}
          onChange={page.setFilters}
          onClear={page.clearFilters}
          ownerOptions={page.ownerOptions}
          activeCount={page.activeCount}
          isLoading={page.members.isLoading}
          trailing={
            <>
              <LeadSavedViewsMenu
                views={views.views}
                isSaving={views.isSaving}
                onApply={page.applyView}
                onSave={(name) => views.saveView(name, page.currentViewQuery)}
                onDelete={views.deleteView}
              />
              <LeadColumnsChooser columns={page.columns} onChange={(columns) => void page.saveColumns(columns)} />
            </>
          }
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
