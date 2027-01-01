import { LeadsBulkBar } from "@/components/leads/LeadsBulkBar";
import { LeadsTableRow } from "@/components/leads/LeadsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TablePagination } from "@/components/shared/TablePagination";
import { Button } from "@/components/ui/button";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/constants/leads/leadColumns";
import { TABLE_PAGE_SIZE } from "@/constants/shared/tablePagination";
import { useLeadSelection } from "@/hooks/leads/useLeadSelection";
import { usePermission } from "@/hooks/shared/usePermission";
import { leadGridStyle } from "@/utils/leads/leadsTableColumns";
import { countActiveLeadFilters } from "@/utils/leads/leadListParams";

// Why the table is empty, and what to do next
function LeadsEmptyText({ hasFilters, showDeleted, canCreate, onClearFilters }) {
  if (hasFilters) {
    return (
      <>
        No leads match these filters.{" "}
        <Button type="button" variant="link" size="inline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </>
    );
  }
  if (showDeleted) return "No deleted leads.";
  if (canCreate) return "No leads yet. Add the first one.";
  return "No leads yet.";
}

// The leads that match the filters, one page at a time. tools: the search and the filters.
// While leads are selected, what to do with them stands in their place
export function LeadsTable({ matchingLeads, list, columns, isLoading, showDeleted, tools, onAdd, onEdit }) {
  const { can } = usePermission();

  // An old link can ask for a page that is not there any more
  const pageCount = Math.max(1, Math.ceil(matchingLeads.length / TABLE_PAGE_SIZE));
  const page = Math.min(list.page, pageCount);
  const pageLeads = matchingLeads.slice((page - 1) * TABLE_PAGE_SIZE, page * TABLE_PAGE_SIZE);

  // Only leads that one of the actions for selected leads can take
  const hasListAction = !showDeleted && (can("leads.assign") || can("leads.import"));
  const canSelect = (lead) =>
    hasListAction || can("leads.delete", lead) || (!showDeleted && can("leads.update", lead));
  const selectableOnPage = pageLeads.filter(canSelect);
  const selection = useLeadSelection(matchingLeads.filter(canSelect), selectableOnPage);
  const hasSelection = selection.selectedLeads.length > 0;
  const gridStyle = leadGridStyle(columns);
  const hasFilters = countActiveLeadFilters(list.filters) > 0 || Boolean(list.filters.q);
  const canCreate = can("leads.create");
  const canEdit = (lead) => !showDeleted && can("leads.update", lead);

  const headers = [
    {
      id: "bulk",
      label: "Select",
      header: (
        <RowCheckbox
          checked={selection.isPageSelected}
          onCheckedChange={selection.togglePage}
          ariaLabel="Select all leads on this page"
          disabled={selectableOnPage.length === 0}
        />
      ),
    },
    ...columns.map((column) => ({
      id: column,
      label: LEAD_COLUMN_LABELS[column],
      align: column === "deal_value" ? "right" : undefined,
    })),
    { id: "actions", label: "", align: "right" },
  ];

  return (
    <DataTable
      title={showDeleted ? "Deleted leads" : "Leads"}
      count={isLoading ? undefined : matchingLeads.length}
      toolbar={hasSelection ? <LeadsBulkBar selection={selection} showDeleted={showDeleted} /> : tools}
      gridStyle={gridStyle}
      columns={headers}
      isLoading={isLoading}
      contentOf={page}
      isEmpty={matchingLeads.length === 0}
      emptyPicture={hasFilters ? "nothing-found" : "no-leads"}
      emptyMessage={
        <LeadsEmptyText
          hasFilters={hasFilters}
          showDeleted={showDeleted}
          canCreate={canCreate}
          onClearFilters={list.clearFilters}
        />
      }
      emptyAction={hasFilters || showDeleted || !canCreate ? undefined : { label: "Add lead", onClick: onAdd }}
      paginated={false}
      contentMinWidthPx={columns.length * LEAD_COLUMN_MIN_PX}
      footer={
        pageCount > 1 ? (
          <TablePagination page={page} pageCount={pageCount} onPageChange={list.setPage} total={matchingLeads.length} />
        ) : undefined
      }
    >
      {pageLeads.map((lead) => (
        <LeadsTableRow
          key={lead.id}
          lead={lead}
          columns={columns}
          gridStyle={gridStyle}
          isSelected={selection.selectedIds.has(lead.id)}
          onToggle={selection.toggleLead}
          canSelect={canSelect(lead)}
          canEdit={canEdit(lead)}
          onEdit={onEdit}
        />
      ))}
    </DataTable>
  );
}
