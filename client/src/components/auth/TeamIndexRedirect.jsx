import { Navigate } from "react-router";

import { TEAM_HOME } from "@/constants/routes/authRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { TODAY_PATH } from "@/constants/routes/crmRoutes";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

/** `/team-portal` sends sales roles to CRM Today and everyone else to the dashboard. */
export function TeamIndexRedirect() {
  const { teamRole } = useAuth();
  return <Navigate to={isSalesRole(teamRole) ? TODAY_PATH : TEAM_HOME} replace />;
}
