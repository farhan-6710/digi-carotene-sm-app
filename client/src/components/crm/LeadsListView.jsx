import { useMemo } from "react";

import { LeadCard } from "@/components/crm/LeadCard";
import { LeadsTableRow } from "@/components/crm/LeadsTableRow";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/constants/crm/leadColumns";
import { buildSkeletonLeads } from "@/constants/crm/skeletons";
import { leadGridStyle } from "@/utils/crm/leadColumnUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TablePagination } from "@/components/shared/TablePagination";
import { DataTable } from "@/components/shared/DataTable";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { skeletonRowCount } from "@/utils/shared/skeletonRowCount";

/** Leads in the shared table (cards below md), one page at a time from the list hook. */
export function LeadsListView({
  leads: loadedLeads,
  totalCount: loadedCount,
  columns,
  isLoading,
  emptyMessage,
  selectable,
  selectedIds,
  allRenderedSelected,
  onToggle,
  onToggleRendered,
  page,
  pageCount,
  onPageChange,
  showPagination,
  canEditLead,
  onEditLead,
  showDeleted,
  toolbar,
}) {
  // While loading, the real table and cards are filled with placeholders for phantom-ui to measure.
  const leads = useMemo(() => (isLoading ? buildSkeletonLeads(skeletonRowCount()) : loadedLeads), [isLoading, loadedLeads]);
  const totalCount = isLoading ? leads.length : loadedCount;
  const gridStyle = useMemo(() => leadGridStyle(columns, selectable), [columns, selectable]);

  const headers = useMemo(() => [
    ...(selectable
      ? [{
          id: "select",
          label: "Select",
          header: (
            <RowCheckbox
              checked={allRenderedSelected}
              onCheckedChange={onToggleRendered}
              ariaLabel="Select all leads on this page"
              disabled={leads.length === 0}
            />
          ),
        }]
      : []),
    ...columns.map((column) => ({ id: column, label: LEAD_COLUMN_LABELS[column] })),
    { id: "actions", label: "", align: "right" },
  ], [selectable, allRenderedSelected, onToggleRendered, leads.length, columns]);

  const rowProps = (lead) => ({ lead, selectable, selected: selectedIds.has(lead.id), onToggle, showDeleted });

  const view = (
    <DataTable
      title={showDeleted ? "Deleted leads" : "Leads"}
      count={totalCount}
      description={showDeleted ? "Admins can restore them" : ""}
      headerAside={toolbar}
      gridClass=""
      gridStyle={gridStyle}
      columns={headers}
      isLoading={false}
      isEmpty={totalCount === 0}
      emptyMessage={emptyMessage}
      paginated={false}
      contentMinWidthPx={columns.length * LEAD_COLUMN_MIN_PX}
      footer={showPagination && !isLoading ? <TablePagination page={page} pageCount={pageCount} onPageChange={onPageChange} /> : undefined}
      mobileContent={
        <div className="space-y-2 p-3">
          {totalCount === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">{emptyMessage}</p>
          ) : (
            leads.map((lead) => <LeadCard key={lead.id} {...rowProps(lead)} showStage />)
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
