import { Navigate, Outlet } from "react-router";

import { DASHBOARD_PATH } from "@/constants/routes/authRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";

// Opens the CRM pages only for roles that may read the CRM. Everyone else goes to the Dashboard
export function CrmRoute() {
  const { can } = usePermissions();
  return can("crm.read") ? <Outlet /> : <Navigate to={DASHBOARD_PATH} replace />;
}
