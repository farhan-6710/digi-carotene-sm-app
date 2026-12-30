import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { AuditLogFiltersBar } from "@/components/settings/AuditLogFiltersBar";
import { AuditLogTableRow } from "@/components/settings/AuditLogTableRow";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { DataTable } from "@/components/shared/DataTable";
import { TablePagination } from "@/components/shared/TablePagination";
import { AUDIT_LOG_TABLE } from "@/constants/settings/auditLog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { fetchAuditLog } from "@/services/settings/auditLogService";
import {
  readAuditFilters,
  readAuditPage,
  withAuditFilters,
  withAuditPage,
} from "@/utils/settings/auditLogFilters";

// Settings → Audit log: who changed what, newest first. The address holds the filters and the page.
// The route opens it only with auditLog.read
export function AuditLogPage() {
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

  const changeFilters = (changes) =>
    setSearchParams((current) => withAuditFilters(current, changes), { replace: true });
  const changePage = (newPage) => setSearchParams((current) => withAuditPage(current, newPage), { replace: true });
  const reload = () => {
    void log.refetch();
    void members.reload();
  };

  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <PageLayout
      heading="Settings"
      description="See who changed your leads and clients, and when. You can look back 2 years."
      tabs={<SettingsTabs activeId="audit-log" />}
      error={log.error?.message ?? members.error}
      onRetry={reload}
    >
      {log.isLoadingError ? null : (
        <DataTable
          title="Audit log"
          count={log.data?.total}
          actions={
            <AuditLogFiltersBar filters={filters} memberOptions={members.memberOptions} onChange={changeFilters} />
          }
          gridClass={AUDIT_LOG_TABLE.gridClass}
          columns={AUDIT_LOG_TABLE.columns}
          isLoading={isLoading}
          isEmpty={log.data?.rows.length === 0}
          emptyPicture={isFiltered ? "nothing-found" : "no-history"}
          emptyMessage={
            isFiltered
              ? "Nothing matches. Change the date or the filters."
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
      )}
    </PageLayout>
  );
}
