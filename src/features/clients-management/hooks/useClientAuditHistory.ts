import { useCallback } from "react";

import type { AuditLogEntry } from "@/features/crm/types/types";
import { fetchEntityAuditLog } from "@/services/crm/auditLogService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Audit rows for one client; only loads while the History drawer is open. */
export function useClientAuditHistory(clientId: string, open: boolean) {
  const load = useCallback(
    async (): Promise<AuditLogEntry[]> =>
      open ? fetchEntityAuditLog("client", clientId) : [],
    [clientId, open],
  );
  const { data: entries, isLoading, error, reload } = useFetch<AuditLogEntry[]>(load, []);
  return { entries, isLoading, error, reload };
}
