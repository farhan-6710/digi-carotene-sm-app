import { Navigate } from "react-router";

import { TEAM_HOME } from "@/features/auth/constants/routes";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { MY_DAY_PATH } from "@/features/crm/constants/routes";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

/** `/team-portal` sends sales roles to My Day and everyone else to the dashboard. */
export function TeamIndexRedirect() {
  const { teamRole } = useAuth();
  return <Navigate to={isSalesRole(teamRole) ? MY_DAY_PATH : TEAM_HOME} replace />;
}
