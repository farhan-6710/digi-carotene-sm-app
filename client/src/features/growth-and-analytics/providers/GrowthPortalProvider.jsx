import { useMemo } from "react";

import { GrowthPortalContext } from "@/features/growth-and-analytics/providers/growthPortalContext";

export function GrowthPortalProvider({
  basePath,
  canManageAccounts,
  children,
}) {
  const value = useMemo(
    () => ({ basePath, canManageAccounts }),
    [basePath, canManageAccounts],
  );

  return (
    <GrowthPortalContext.Provider value={value}>
      {children}
    </GrowthPortalContext.Provider>
  );
}
