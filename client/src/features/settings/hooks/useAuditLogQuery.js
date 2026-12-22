import { useCallback } from "react";

import { AUDIT_LOG_PAGE_SIZE } from "@/features/settings/constants/auditLog";
import { fetchAuditEntityNames, fetchAuditLogPage } from "@/services/crm/auditLogService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY = { rows: [], total: 0, names: new Map() };

function idsOf(rows, entityType) {
  return [
    ...new Set(
      rows
        .filter((row) => row.entity_type === entityType && row.entity_id)
        .map((row) => row.entity_id),
    ),
  ];
}

/** One server-side page of the global audit log plus the record names it links to. */
export function useAuditLogQuery(filters, page) {
  const load = useCallback(async () => {
    const { rows, total } = await fetchAuditLogPage(filters, page, AUDIT_LOG_PAGE_SIZE);
    const names = await fetchAuditEntityNames(idsOf(rows, "lead"), idsOf(rows, "client"));
    return { rows, total, names };
  }, [filters, page]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);
  const pageCount = Math.max(1, Math.ceil(data.total / AUDIT_LOG_PAGE_SIZE));

  return { ...data, pageCount, isLoading, error, reload };
}
