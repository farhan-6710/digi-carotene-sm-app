import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AuditLogFiltersBar } from "@/components/settings/AuditLogFiltersBar";
import { AuditLogPagination } from "@/components/settings/AuditLogPagination";
import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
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

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-primary">Audit log</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Creates, deletes and changes to stage, owner, source, value, phone and email on leads and
          clients, plus imports, exports and bulk actions. Times are IST; entries are kept for 2 years.
        </p>
      </div>

      <AuditLogFiltersBar filters={filters} memberOptions={members.memberOptions} onChange={changeFilters} />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      {isLoading ? (
        <RowsSkeleton rows={4} className="px-6" />
      ) : log.isLoadingError ? null : log.data.rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {Object.values(filters).some(Boolean)
            ? "No entries match these filters. Clear filters to see everything."
            : "No audit entries yet. Changes to leads and clients will appear here."}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {log.data.rows.map((entry) => (
            <AuditLogRow key={entry.id} entry={entry} lookups={lookups} showEntity />
          ))}
        </ul>
      )}

      {log.data ? (
        <AuditLogPagination
          page={log.data.page}
          pageCount={log.data.page_count}
          total={log.data.total}
          disabled={isLoading}
          onPageChange={changePage}
        />
      ) : null}
    </section>
  );
}
