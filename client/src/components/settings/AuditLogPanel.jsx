import { AuditLogFiltersBar } from "@/components/settings/AuditLogFiltersBar";
import { AuditLogPagination } from "@/components/settings/AuditLogPagination";
import { AuditLogRow } from "@/components/settings/AuditLogRow";
import { useAuditLogFilters } from "@/hooks/settings/useAuditLogFilters";
import { useAuditLogQuery } from "@/hooks/settings/useAuditLogQuery";
import { useAuditValueLookups } from "@/hooks/settings/useAuditValueLookups";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TableLoadingState } from "@/components/shared/LoadingSpinner";

/** Settings → Audit log (E7-S3): admins only, newest first, kept for 2 years. */
export function AuditLogPanel() {
  const { filters, page, setFilters, setPage } = useAuditLogFilters();
  const log = useAuditLogQuery(filters, page);
  const { lookups, memberOptions } = useAuditValueLookups();
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-primary">Audit log</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Creates, deletes and changes to stage, owner, source, value, phone and email on leads and
          clients, plus imports, exports and bulk actions. Times are IST; entries are kept for 2 years.
        </p>
      </div>

      <AuditLogFiltersBar filters={filters} memberOptions={memberOptions} onChange={setFilters} />

      {log.isLoading ? <TableLoadingState /> : null}
      {!log.isLoading && log.error ? (
        <ErrorBanner message={log.error} onRetry={() => void log.reload()} />
      ) : null}
      {!log.isLoading && !log.error && log.rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters
            ? "No entries match these filters. Clear filters to see everything."
            : "No audit entries yet. Changes to leads and clients will appear here."}
        </p>
      ) : null}
      {!log.isLoading && !log.error && log.rows.length > 0 ? (
        <ul className="divide-y divide-border">
          {log.rows.map((entry) => (
            <AuditLogRow
              key={entry.id}
              entry={entry}
              lookups={lookups}
              showEntity
              entityName={entry.entity_id ? log.names.get(entry.entity_id) : undefined}
            />
          ))}
        </ul>
      ) : null}

      <AuditLogPagination
        page={page}
        pageCount={log.pageCount}
        total={log.total}
        disabled={log.isLoading}
        onPageChange={setPage}
      />
    </section>
  );
}
