import { useMemo } from "react";

import { GrowthPortalContext } from "@/providers/growthPortalContext";

// Tells the Growth pages in which portal they are, and if accounts may be managed there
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
