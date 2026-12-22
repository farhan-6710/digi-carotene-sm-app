import { useMemo } from "react";

import { useClientPortalData } from "@/hooks/client-portal/useClientPortalData";
import { ClientPortalContext } from "@/providers/clientPortalContext";

export function ClientPortalProvider({ children }) {
  const { data, isLoading, error, reload } = useClientPortalData();
  const value = useMemo(
    () => ({ ...data, loading: isLoading, error, refresh: reload }),
    [data, isLoading, error, reload],
  );

  return <ClientPortalContext.Provider value={value}>{children}</ClientPortalContext.Provider>;
}
