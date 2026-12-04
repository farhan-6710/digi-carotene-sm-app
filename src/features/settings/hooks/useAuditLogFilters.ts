import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import { AUDIT_LOG_PARAMS } from "@/features/settings/constants/auditLog";
import type { AuditLogFilters } from "@/features/settings/types/types";

const FILTER_PARAM: Record<keyof AuditLogFilters, string> = {
  actorId: AUDIT_LOG_PARAMS.actor,
  entityType: AUDIT_LOG_PARAMS.entity,
  field: AUDIT_LOG_PARAMS.action,
  from: AUDIT_LOG_PARAMS.from,
  to: AUDIT_LOG_PARAMS.to,
};

/** Audit log filters + page, kept in the URL next to `?tab=audit`. */
export function useAuditLogFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<AuditLogFilters>(
    () => ({
      actorId: searchParams.get(AUDIT_LOG_PARAMS.actor),
      entityType: searchParams.get(AUDIT_LOG_PARAMS.entity),
      field: searchParams.get(AUDIT_LOG_PARAMS.action),
      from: searchParams.get(AUDIT_LOG_PARAMS.from),
      to: searchParams.get(AUDIT_LOG_PARAMS.to),
    }),
    [searchParams],
  );
  const page = Math.max(0, Number(searchParams.get(AUDIT_LOG_PARAMS.page) ?? 0) || 0);

  const setFilters = useCallback(
    (patch: Partial<AuditLogFilters>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(patch)) {
            const param = FILTER_PARAM[key as keyof AuditLogFilters];
            if (value) next.set(param, value);
            else next.delete(param);
          }
          next.delete(AUDIT_LOG_PARAMS.page);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (nextPage > 0) next.set(AUDIT_LOG_PARAMS.page, String(nextPage));
          else next.delete(AUDIT_LOG_PARAMS.page);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { filters, page, setFilters, setPage };
}
