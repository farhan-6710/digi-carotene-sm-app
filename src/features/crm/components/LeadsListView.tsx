import { useMemo } from "react";

import { LeadCard } from "@/features/crm/components/LeadCard";
import { LeadsTableRow } from "@/features/crm/components/LeadsTableRow";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/features/crm/constants/leadColumns";
import { buildSkeletonLeads } from "@/features/crm/constants/skeletons";
import type { LeadsListViewProps } from "@/features/crm/types/listComponents";
import { leadGridStyle } from "@/features/crm/utils/leadColumnUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryPagination } from "@/shared/components/DirectoryPagination";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { Phantom } from "@/shared/components/Phantom";
import type { DirectoryTableColumn } from "@/shared/types/directory";
import { skeletonRowCount } from "@/shared/utils/skeletonRowCount";

/** Leads in the shared directory table (cards below md), one page at a time from the list hook. */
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
}: LeadsListViewProps) {
  // While loading, the real table and cards are filled with placeholders for phantom-ui to measure.
  const leads = useMemo(() => (isLoading ? buildSkeletonLeads(skeletonRowCount()) : loadedLeads), [isLoading, loadedLeads]);
  const totalCount = isLoading ? leads.length : loadedCount;
  const gridStyle = useMemo(() => leadGridStyle(columns, selectable), [columns, selectable]);

  const headers = useMemo((): DirectoryTableColumn[] => [
    ...(selectable
      ? [{
          id: "select",
          label: "Select",
          header: (
            <DirectoryBulkCheckbox
              checked={allRenderedSelected}
              onCheckedChange={onToggleRendered}
              ariaLabel="Select all leads on this page"
              disabled={leads.length === 0}
            />
          ),
        }]
      : []),
    ...columns.map((column) => ({ id: column, label: LEAD_COLUMN_LABELS[column] })),
    { id: "actions", label: "", align: "right" as const },
  ], [selectable, allRenderedSelected, onToggleRendered, leads.length, columns]);

  const rowProps = (lead: (typeof leads)[number]) => ({ lead, selectable, selected: selectedIds.has(lead.id), onToggle, showDeleted });

  const view = (
    <DirectoryTable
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
      footer={showPagination && !isLoading ? <DirectoryPagination page={page} pageCount={pageCount} onPageChange={onPageChange} /> : undefined}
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
    </DirectoryTable>
  );

  return isLoading ? <Phantom>{view}</Phantom> : view;
}
