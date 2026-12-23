import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AuditLogFiltersBar } from "@/components/settings/AuditLogFiltersBar";
import { AuditLogTableRow } from "@/components/settings/AuditLogTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TablePagination } from "@/components/shared/TablePagination";
import { AUDIT_LOG_TABLE } from "@/constants/settings/auditLog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { fetchAuditLog } from "@/services/crm/auditLogService";
import {
  readAuditFilters,
  readAuditPage,
  withAuditFilters,
  withAuditPage,
} from "@/utils/settings/auditLogFilters";

// Settings → Audit log: who changed what, newest first. The address holds the filters and the page
export function AuditLogPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readAuditFilters(searchParams);
  const page = readAuditPage(searchParams);
  const members = useCrmMembers();
  const lookups = useAuditValueLookups();

  // Fetch one page of the log using the audit log API
  const log = useQuery({
    queryKey: QUERY_KEYS.AUDIT_LOG(filters, page),
    queryFn: () => fetchAuditLog({ ...filters, page }),
    // The page buttons stay in place while another page loads
    placeholderData: keepPreviousData,
    // A log is always read fresh, so never show an older copy first
    gcTime: 0,
  });
  const isLoading = log.isPending || log.isPlaceholderData;
  const error = log.error?.message ?? members.error;

  const changeFilters = (changes) =>
    setSearchParams((current) => withAuditFilters(current, changes), { replace: true });
  const changePage = (newPage) => setSearchParams((current) => withAuditPage(current, newPage), { replace: true });
  const reload = () => {
    void log.refetch();
    void members.reload();
  };

  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <>
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      {log.isLoadingError ? null : (
        // At least as high as the screen: a short list must not scroll the page back and move the filters
        <div className="min-h-dvh">
          <DataTable
            title="Audit log"
            description="Changes to leads and clients, imports, exports and bulk actions. Times are in IST, kept for 2 years."
            count={log.data?.total}
            actions={
              <AuditLogFiltersBar filters={filters} memberOptions={members.memberOptions} onChange={changeFilters} />
            }
            gridClass={AUDIT_LOG_TABLE.gridClass}
            columns={AUDIT_LOG_TABLE.columns}
            isLoading={isLoading}
            isEmpty={log.data?.rows.length === 0}
            emptyMessage={
              isFiltered
                ? "Nothing matches. Change the days or the filters."
                : "Nothing yet. Changes to leads and clients will appear here."
            }
            paginated={false}
            footer={
              log.data?.page_count > 1 ? (
                <TablePagination
                  page={log.data.page + 1}
                  pageCount={log.data.page_count}
                  onPageChange={(newPage) => changePage(newPage - 1)}
                />
              ) : undefined
            }
          >
            {(log.data?.rows ?? []).map((entry) => (
              <AuditLogTableRow key={entry.id} entry={entry} lookups={lookups} />
            ))}
          </DataTable>
        </div>
      )}
    </>
  );
}
