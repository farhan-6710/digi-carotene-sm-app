import { useMemo } from "react";

import { LeadCard } from "@/features/crm/components/LeadCard";
import { LeadsTableRow } from "@/features/crm/components/LeadsTableRow";
import { LEAD_COLUMN_LABELS, LEAD_COLUMN_MIN_PX } from "@/features/crm/constants/leadColumns";
import { SKELETON_LEADS } from "@/features/crm/constants/skeletons";
import type { LeadsListViewProps } from "@/features/crm/types/listComponents";
import { leadGridStyle } from "@/features/crm/utils/leadColumnUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryPagination } from "@/shared/components/DirectoryPagination";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { Phantom } from "@/shared/components/Phantom";
import type { DirectoryTableColumn } from "@/shared/types/directory";

/** Desktop table + mobile cards. One Directory page of rows at a time (shadcn Pagination). */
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
}: LeadsListViewProps) {
  // While loading, the real table and cards are filled with placeholders for phantom-ui to measure.
  const leads = isLoading ? SKELETON_LEADS : loadedLeads;
  const totalCount = isLoading ? SKELETON_LEADS.length : loadedCount;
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
    ...columns.map((column) => ({ id: column, label: LEAD_COLUMN_LABELS[column].toUpperCase() })),
    { id: "actions", label: "", align: "right" as const },
  ], [selectable, allRenderedSelected, onToggleRendered, leads.length, columns]);

  const rowProps = (lead: (typeof leads)[number]) => ({
    lead,
    selectable,
    selected: selectedIds.has(lead.id),
    onToggle,
    showDeleted,
  });

  const pager = showPagination && !isLoading ? (
    <DirectoryPagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
  ) : null;

  const view = (
    <div className="space-y-3">
      <div className="hidden md:block">
        <DirectoryTable
          title={showDeleted ? "Deleted leads" : "Leads"}
          description={`${totalCount} lead${totalCount === 1 ? "" : "s"}${showDeleted ? " · restorable for 30 days after deletion" : ""}`}
          gridClass=""
          gridStyle={gridStyle}
          columns={headers}
          isLoading={false}
          isEmpty={totalCount === 0}
          emptyMessage={emptyMessage}
          paginated={false}
          contentMinWidthPx={columns.length * LEAD_COLUMN_MIN_PX}
        >
          {leads.map((lead) => (
            <LeadsTableRow
              key={lead.id}
              {...rowProps(lead)}
              columns={columns}
              gridStyle={gridStyle}
              canEdit={canEditLead(lead)}
              onEdit={onEditLead}
            />
          ))}
        </DirectoryTable>
        {pager ? (
          <div className="mt-3 flex justify-end">{pager}</div>
        ) : null}
      </div>

      <div className="space-y-2 md:hidden">
        {totalCount === 0 ? (
          <p className="rounded-2xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          leads.map((lead) => <LeadCard key={lead.id} {...rowProps(lead)} showStage />)
        )}
        {pager ? <div className="flex justify-end pt-1">{pager}</div> : null}
      </div>
    </div>
  );

  return isLoading ? <Phantom>{view}</Phantom> : view;
}
