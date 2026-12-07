import { useState } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";

import { LeadColumnsChooser } from "@/features/crm/components/LeadColumnsChooser";
import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadImportDialog } from "@/features/crm/components/LeadImportDialog";
import { LeadSavedViewsMenu } from "@/features/crm/components/LeadSavedViewsMenu";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import { LeadTagDialog } from "@/features/crm/components/LeadTagDialog";
import { LeadsBoard } from "@/features/crm/components/LeadsBoard";
import { LeadsBulkBar } from "@/features/crm/components/LeadsBulkBar";
import { LeadsFilterBar } from "@/features/crm/components/LeadsFilterBar";
import { LeadsListView } from "@/features/crm/components/LeadsListView";
import { LeadsViewToggle } from "@/features/crm/components/LeadsViewToggle";
import { useLeadBoardMove } from "@/features/crm/hooks/useLeadBoardMove";
import { useLeadBulkActions } from "@/features/crm/hooks/useLeadBulkActions";
import { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import { useLeadExport } from "@/features/crm/hooks/useLeadExport";
import { useLeadSavedViews } from "@/features/crm/hooks/useLeadSavedViews";
import { useLeadsManagement } from "@/features/crm/hooks/useLeadsManagement";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

/** Leads list and board. Filters, view and "deleted" live in the URL. */
export function LeadsManagementPage() {
  const page = useLeadsManagement();
  const { canCrm } = usePermissions();
  const views = useLeadSavedViews();
  const exporter = useLeadExport();
  const [importOpen, setImportOpen] = useState(false);
  const form = useLeadDialog({ reload: page.query.reload, setError: page.query.setError });
  const board = useLeadBoardMove({ leads: page.query.leads, setLeads: page.query.setLeads });
  const bulk = useLeadBulkActions({
    selectedLeads: page.selectedLeads,
    ownerName: (id) => page.members.memberName(id),
    reload: page.query.reload,
    clear: page.selection.clear,
  });

  return (
    <PageShell
      heading={page.showDeleted ? "Deleted leads" : "Leads"}
      description="Every open lead, or the board by stage. Filters stay in the address so a view can be shared."
      error={page.query.error}
      onRetry={() => void page.query.reload()}
      actions={
        <div className="flex flex-wrap gap-2">
          <LeadsViewToggle view={page.view} onChange={page.setView} />
          {canCrm("deleteLeads") ? (
            <Button
              type="button"
              variant={page.showDeleted ? "secondary" : "outline"}
              className="rounded-full"
              onClick={() => page.setShowDeleted(!page.showDeleted)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {page.showDeleted ? "Back to leads" : "Deleted"}
            </Button>
          ) : null}
          {canCrm("importExportLeads") && !page.showDeleted ? (
            <>
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setImportOpen(true)}>
                <Upload className="size-4" aria-hidden="true" />
                Import
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={exporter.isExporting || page.filtered.length === 0}
                onClick={() => void exporter.exportLeads(page.filtered, page.columns)}
              >
                <Download className="size-4" aria-hidden="true" />
                Export
              </Button>
            </>
          ) : null}
          {!page.showDeleted ? (
            <Button type="button" className="rounded-full" onClick={form.openAddDialog}>
              <Plus className="size-4" aria-hidden="true" />
              Add lead
            </Button>
          ) : null}
        </div>
      }
      dialog={
        <>
          <LeadDialog {...form.dialog} />
          <LeadImportDialog
            open={importOpen}
            onOpenChange={setImportOpen}
            existingLeads={page.query.leads}
            onImported={page.query.reload}
          />
          <LeadStageChangeDialog {...board.stageDialog} />
          <LeadStageChangeDialog {...bulk.stageDialog} />
          <LeadTagDialog {...bulk.tagDialog} />
          <ConfirmationModal
            open={bulk.assignConfirm.open}
            onOpenChange={bulk.assignConfirm.onOpenChange}
            title={bulk.assignConfirm.title}
            description="Each person gets one summary, not one notification per lead."
            confirmLabel="Reassign"
            loading={bulk.isWorking}
            onConfirm={bulk.assignConfirm.onConfirm}
          />
          <ConfirmationModal
            open={bulk.deleteConfirm.open}
            onOpenChange={bulk.deleteConfirm.onOpenChange}
            title={bulk.deleteConfirm.title}
            description="Deleted leads stay restorable for 30 days from the Deleted view."
            confirmLabel="Delete"
            confirmVariant="destructive"
            loading={bulk.isWorking}
            onConfirm={bulk.deleteConfirm.onConfirm}
          />
        </>
      }
    >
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

      {page.view === "board" && !page.showDeleted ? (
        <LeadsBoard
          leads={page.filtered}
          isLoading={page.query.isLoading}
          showClosed={page.showClosed}
          onShowClosedChange={page.setShowClosed}
          canDrag={page.canDrag}
          onMove={board.onMove}
        />
      ) : (
        <LeadsListView
          leads={page.pageLeads}
          totalCount={page.filtered.length}
          columns={page.columns}
          isLoading={page.query.isLoading}
          emptyMessage={page.emptyMessage}
          selectable
          selectedIds={page.selection.selectedSet}
          allRenderedSelected={page.selection.allRenderedSelected}
          onToggle={page.selection.toggle}
          onToggleRendered={page.selection.toggleRendered}
          page={page.pagination.page}
          pageCount={page.pagination.pageCount}
          onPageChange={page.pagination.setPage}
          showPagination={page.pagination.showPagination}
          canEditLead={page.canEditLead}
          onEditLead={form.openEditDialog}
          showDeleted={page.showDeleted}
        />
      )}
    </PageShell>
  );
}
