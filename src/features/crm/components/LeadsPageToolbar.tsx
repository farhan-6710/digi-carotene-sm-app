import { LeadColumnsChooser } from "@/features/crm/components/LeadColumnsChooser";
import { LeadSavedViewsMenu } from "@/features/crm/components/LeadSavedViewsMenu";
import { LeadsBulkBar } from "@/features/crm/components/LeadsBulkBar";
import { LeadsFilterBar } from "@/features/crm/components/LeadsFilterBar";
import type { LeadsPageToolbarProps } from "@/features/crm/types/leadsPageComponents";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Filters with saved views and columns, then the bulk bar when leads are selected. */
export function LeadsPageToolbar({ page, views, bulk, exporter }: LeadsPageToolbarProps) {
  const { canCrm } = usePermissions();

  return (
    <>
      {!page.showDeleted ? (
        <LeadsFilterBar
          filters={page.filters}
          onChange={page.setFilters}
          onClear={page.clearFilters}
          ownerOptions={page.ownerOptions}
          activeCount={page.activeCount}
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
          onExport={() => void exporter.exportLeads(page.selectedLeads, page.columns)}
          onDelete={bulk.requestDelete}
          onRestore={() => void bulk.restore()}
        />
      ) : null}
    </>
  );
}
