import { LeadsTableRow } from "@/components/leads/LeadsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TablePagination } from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/constants/crm/leadColumns";
import { TABLE_PAGE_SIZE } from "@/constants/shared/tablePagination";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLeadSelection } from "@/hooks/crm/useLeadSelection";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { leadGridStyle } from "@/utils/crm/leadColumnUtils";
import { countActiveLeadFilters } from "@/utils/crm/leadListParams";

// The leads that match the filters, one page at a time. renderTools: the search, or what to do with the selected leads
export function LeadsTable({ matchingLeads, list, columns, isLoading, showDeleted, renderTools, onAdd, onEdit }) {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();

  // An old link can ask for a page that is not there any more
  const pageCount = Math.max(1, Math.ceil(matchingLeads.length / TABLE_PAGE_SIZE));
  const page = Math.min(list.page, pageCount);
  const pageLeads = matchingLeads.slice((page - 1) * TABLE_PAGE_SIZE, page * TABLE_PAGE_SIZE);

  const selection = useLeadSelection(matchingLeads, pageLeads);
  const gridStyle = leadGridStyle(columns);
  const hasFilters = countActiveLeadFilters(list.filters) > 0 || Boolean(list.filters.q);
  const canEdit = (lead) => !showDeleted && (canCrm("viewAllLeads") || lead.owner_id === teamMemberId);

  const headers = [
    {
      id: "bulk",
      label: "Select",
      header: (
        <RowCheckbox
          checked={selection.isPageSelected}
          onCheckedChange={selection.togglePage}
          ariaLabel="Select all leads on this page"
          disabled={pageLeads.length === 0}
        />
      ),
    },
    ...columns.map((column) => ({ id: column, label: LEAD_COLUMN_LABELS[column] })),
    { id: "actions", label: "", align: "right" },
  ];

  const emptyMessage = hasFilters ? (
    <>
      No leads match these filters.{" "}
      <Button type="button" variant="link" size="inline" onClick={list.clearFilters}>
        Clear filters
      </Button>
    </>
  ) : showDeleted ? (
    "No deleted leads."
  ) : (
    "No leads yet. Add the first one."
  );

  return (
    <DataTable
      title={showDeleted ? "Deleted leads" : "Leads"}
      count={isLoading ? undefined : matchingLeads.length}
      actions={renderTools(selection)}
      gridStyle={gridStyle}
      columns={headers}
      isLoading={isLoading}
      contentOf={page}
      isEmpty={matchingLeads.length === 0}
      emptyPicture={hasFilters ? "nothing-found" : "no-leads"}
      emptyMessage={emptyMessage}
      emptyAction={hasFilters || showDeleted ? undefined : { label: "Add lead", onClick: onAdd }}
      paginated={false}
      contentMinWidthPx={columns.length * LEAD_COLUMN_MIN_PX}
      footer={pageCount > 1 ? <TablePagination page={page} pageCount={pageCount} onPageChange={list.setPage} /> : undefined}
    >
      {pageLeads.map((lead) => (
        <LeadsTableRow
          key={lead.id}
          lead={lead}
          columns={columns}
          gridStyle={gridStyle}
          isSelected={selection.selectedIds.has(lead.id)}
          onToggle={selection.toggleLead}
          canEdit={canEdit(lead)}
          onEdit={onEdit}
        />
      ))}
    </DataTable>
  );
}
