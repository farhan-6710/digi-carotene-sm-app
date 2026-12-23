import { useMemo } from "react";

import { LeadCard } from "@/components/leads/LeadCard";
import { LeadsTableRow } from "@/components/leads/LeadsTableRow";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/constants/crm/leadColumns";
import { buildSkeletonLeads } from "@/constants/crm/skeletons";
import { leadGridStyle } from "@/utils/crm/leadColumnUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TablePagination } from "@/components/shared/TablePagination";
import { DataTable } from "@/components/shared/DataTable";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { skeletonRowCount } from "@/utils/shared/skeletonRowCount";

// One page of leads: a table, or cards on a phone
export function LeadsListView({
  leads: loadedLeads,
  totalCount: loadedCount,
  columns,
  isLoading,
  emptyMessage,
  selection,
  pagination,
  canEditLead,
  onEditLead,
  showDeleted,
  toolbar,
}) {
  // While loading, the real table and cards are filled with placeholder leads.
  const leads = useMemo(() => (isLoading ? buildSkeletonLeads(skeletonRowCount()) : loadedLeads), [isLoading, loadedLeads]);
  const totalCount = isLoading ? leads.length : loadedCount;
  const gridStyle = useMemo(() => leadGridStyle(columns), [columns]);

  const headers = [
    {
      id: "select",
      label: "Select",
      header: (
        <RowCheckbox
          checked={selection.isPageSelected}
          onCheckedChange={selection.togglePage}
          ariaLabel="Select all leads on this page"
          disabled={leads.length === 0}
        />
      ),
    },
    ...columns.map((column) => ({ id: column, label: LEAD_COLUMN_LABELS[column] })),
    { id: "actions", label: "", align: "right" },
  ];

  const rowProps = (lead) => ({
    lead,
    selected: selection.selectedIds.has(lead.id),
    onToggle: selection.toggleLead,
    showDeleted,
  });

  const view = (
    <DataTable
      title={showDeleted ? "Deleted leads" : "Leads"}
      count={totalCount}
      description={showDeleted ? "Admins can restore them" : ""}
      actions={toolbar}
      gridClass=""
      gridStyle={gridStyle}
      columns={headers}
      isLoading={false}
      isEmpty={totalCount === 0}
      emptyMessage={emptyMessage}
      paginated={false}
      contentMinWidthPx={columns.length * LEAD_COLUMN_MIN_PX}
      footer={
        pagination.showPagination && !isLoading ? (
          <TablePagination page={pagination.page} pageCount={pagination.pageCount} onPageChange={pagination.setPage} />
        ) : undefined
      }
      mobileContent={
        <div className="space-y-2 p-3">
          {totalCount === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">{emptyMessage}</p>
          ) : (
            leads.map((lead) => <LeadCard key={lead.id} {...rowProps(lead)} selectable showStage />)
          )}
        </div>
      }
    >
      {leads.map((lead) => (
        <LeadsTableRow key={lead.id} {...rowProps(lead)} columns={columns} gridStyle={gridStyle} canEdit={canEditLead(lead)} onEdit={onEditLead} />
      ))}
    </DataTable>
  );

  return isLoading ? <LoadingSkeleton>{view}</LoadingSkeleton> : view;
}
