import { useState } from "react";

import { LeadsBoard } from "@/features/crm/components/LeadsBoard";
import { LeadsListView } from "@/features/crm/components/LeadsListView";
import { LeadsPageActions } from "@/features/crm/components/LeadsPageActions";
import { LeadsPageToolbar } from "@/features/crm/components/LeadsPageToolbar";
import { LeadsPageDialogs } from "@/features/crm/components/LeadsPageDialogs";
import { useLeadBoardMove } from "@/features/crm/hooks/useLeadBoardMove";
import { useLeadBulkActions } from "@/features/crm/hooks/useLeadBulkActions";
import { useLeadDialog } from "@/features/crm/hooks/useLeadDialog";
import { useLeadExport } from "@/features/crm/hooks/useLeadExport";
import { useLeadSavedViews } from "@/features/crm/hooks/useLeadSavedViews";
import { useLeadsManagement } from "@/features/crm/hooks/useLeadsManagement";
import { PageShell } from "@/shared/components/PageShell";
import { usePermissions } from "@/shared/hooks/usePermissions";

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
        <LeadsPageActions
          view={page.view}
          onViewChange={page.setView}
          showDeleted={page.showDeleted}
          onShowDeletedChange={page.setShowDeleted}
          canDelete={canCrm("deleteLeads")}
          canImportExport={canCrm("importExportLeads")}
          isExporting={exporter.isExporting}
          exportDisabled={page.filtered.length === 0}
          onImport={() => setImportOpen(true)}
          onExport={() => void exporter.exportLeads(page.filtered, page.columns)}
          onAdd={form.openAddDialog}
        />
      }
      dialog={
        <LeadsPageDialogs
          form={form}
          board={board}
          bulk={bulk}
          importOpen={importOpen}
          onImportOpenChange={setImportOpen}
          existingLeads={page.query.leads}
          onImported={page.query.reload}
        />
      }
    >
      <LeadsPageToolbar page={page} views={views} bulk={bulk} exporter={exporter} />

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
