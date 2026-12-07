import { useMemo, type ReactNode } from "react";

import { useClientPortalData } from "@/features/client-portal/hooks/useClientPortalData";
import {
  ClientPortalContext,
  type ClientPortalContextValue,
} from "@/features/client-portal/providers/clientPortalContext";

export function ClientPortalProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error, reload } = useClientPortalData();
  const value = useMemo<ClientPortalContextValue>(
    () => ({ ...data, loading: isLoading, error, refresh: reload }),
    [data, isLoading, error, reload],
  );

  return <ClientPortalContext.Provider value={value}>{children}</ClientPortalContext.Provider>;
}
