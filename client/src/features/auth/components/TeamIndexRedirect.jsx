import { Navigate } from "react-router";

import { TEAM_HOME } from "@/features/auth/constants/routes";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { TODAY_PATH } from "@/features/crm/constants/routes";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";

/** `/team-portal` sends sales roles to CRM Today and everyone else to the dashboard. */
export function TeamIndexRedirect() {
  const { teamRole } = useAuth();
  return <Navigate to={isSalesRole(teamRole) ? TODAY_PATH : TEAM_HOME} replace />;
}
