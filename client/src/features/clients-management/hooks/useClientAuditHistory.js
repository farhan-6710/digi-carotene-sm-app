import { useCallback } from "react";

import { fetchEntityAuditLog } from "@/services/crm/auditLogService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Audit rows for one client; only loads while the History drawer is open. */
export function useClientAuditHistory(clientId, open) {
  const load = useCallback(
    async () =>
      open ? fetchEntityAuditLog("client", clientId) : [],
    [clientId, open],
  );
  const { data: entries, isLoading, error, reload } = useFetch(load, []);
  return { entries, isLoading, error, reload };
}
