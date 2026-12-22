import { CrmSection } from "@/components/crm/CrmSection";
import { LeadsListView } from "@/components/crm/LeadsListView";
import { LeadsPageActions } from "@/components/crm/LeadsPageActions";
import { LeadsPageToolbar } from "@/components/crm/LeadsPageToolbar";
import { LeadsTableTools } from "@/components/crm/LeadsTableTools";
import { LeadsPageDialogs } from "@/components/crm/LeadsPageDialogs";
import { useLeadBulkActions } from "@/hooks/crm/useLeadBulkActions";
import { useLeadDialog } from "@/hooks/crm/useLeadDialog";
import { useLeadExport } from "@/hooks/crm/useLeadExport";
import { useLeadSavedViews } from "@/hooks/crm/useLeadSavedViews";
import { useLeadsManagement } from "@/hooks/crm/useLeadsManagement";
import { usePermissions } from "@/hooks/shared/usePermissions";

/** Leads list. Filters and "deleted" live in the URL. */
export function LeadsManagementPage() {
  const page = useLeadsManagement();
  const { canCrm } = usePermissions();
  const views = useLeadSavedViews();
  const exporter = useLeadExport();
  const form = useLeadDialog({ reload: page.query.reload, setError: page.query.setError });
  const bulk = useLeadBulkActions({
    selectedLeads: page.selectedLeads,
    ownerName: (id) => page.members.memberName(id),
    reload: page.query.reload,
    clear: page.selection.clear,
  });

  return (
    <CrmSection
      error={page.query.error}
      onRetry={() => void page.query.reload()}
      actions={
        <LeadsPageActions
          showDeleted={page.showDeleted}
          canImportExport={canCrm("importExportLeads")}
          isExporting={exporter.isExporting}
          exportDisabled={page.filtered.length === 0}
          onExport={() => void exporter.exportLeads(page.filtered)}
          onAdd={form.openAddDialog}
        />
      }
      dialog={
        <LeadsPageDialogs
          form={form}
          bulk={bulk}
        />
      }
    >
      <LeadsPageToolbar page={page} bulk={bulk} exporter={exporter} />

      {page.query.error ? null : (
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
          toolbar={<LeadsTableTools page={page} views={views} onShowDeleted={() => page.setShowDeleted(true)} />}
        />
      )}
    </CrmSection>
  );
}
