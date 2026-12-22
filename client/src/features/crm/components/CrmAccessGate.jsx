import { Navigate, Outlet } from "react-router";

import { CrmConfigProvider } from "@/features/crm/providers/CrmConfigProvider";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Blocks CRM routes for roles without CRM access and loads CRM config for them. */
export function CrmAccessGate() {
  const { can } = usePermissions();

  if (!can("crm.read")) {
    return <Navigate to="/team-portal/dashboard" replace />;
  }

  return (
    <CrmConfigProvider>
      <Outlet />
    </CrmConfigProvider>
  );
}
