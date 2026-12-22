import { useMemo } from "react";

import { useClientPortalData } from "@/features/client-portal/hooks/useClientPortalData";
import { ClientPortalContext } from "@/features/client-portal/providers/clientPortalContext";

export function ClientPortalProvider({ children }) {
  const { data, isLoading, error, reload } = useClientPortalData();
  const value = useMemo(
    () => ({ ...data, loading: isLoading, error, refresh: reload }),
    [data, isLoading, error, reload],
  );

  return <ClientPortalContext.Provider value={value}>{children}</ClientPortalContext.Provider>;
}
