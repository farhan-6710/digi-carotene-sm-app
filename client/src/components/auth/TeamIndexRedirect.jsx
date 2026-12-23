import { Navigate } from "react-router";

import { TEAM_HOME } from "@/constants/routes/authRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";

// `/team-portal` sends sales roles to Follow-ups and everyone else to Today
export function TeamIndexRedirect() {
  const { teamRole } = useAuth();
  return <Navigate to={isSalesRole(teamRole) ? FOLLOW_UPS_PATH : TEAM_HOME} replace />;
}
