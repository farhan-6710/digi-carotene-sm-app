import { Navigate, Outlet } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";

// Opens its pages only with this permission, or with onlyAdmin only for admins. Everyone else goes to their home page,
// which they may always open. A role that changes closes an open page at once
export function PermissionRoute({ permission, onlyAdmin = false }) {
  const { homePath } = useAuth();
  const { isAdmin, can } = usePermission();
  const mayOpen = onlyAdmin ? isAdmin : can(permission);

  return mayOpen ? <Outlet /> : <Navigate to={homePath} replace />;
}
