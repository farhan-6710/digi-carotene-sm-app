import { Navigate, Outlet } from "react-router";

import { TEAM_HOME } from "@/constants/routes/authRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// Opens the CRM pages only for roles that may read the CRM. Everyone else goes to the dashboard
export function CrmRoute() {
  const { can } = usePermissions();
  return can("crm.read") ? <Outlet /> : <Navigate to={TEAM_HOME} replace />;
}
