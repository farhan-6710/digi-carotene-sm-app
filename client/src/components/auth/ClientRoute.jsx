import { Navigate, Outlet, useLocation } from "react-router";

import { DASHBOARD_PATH, USER_HOME } from "@/constants/routes/authRoutes";
import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";

// Opens the client portal only for clients. Everyone else goes to their own start page
export function ClientRoute() {
  const { loading, user, isClient, isTeam, isPending, profile, hasProfileError } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageSpinner />;
  }

  if (hasProfileError) {
    return <ProfileLoadError />;
  }

  if (!user || !profile) {
    return (
      <Navigate to={buildLoginRedirect(location.pathname, location.search)} replace />
    );
  }

  if (isTeam) {
    return <Navigate to={DASHBOARD_PATH} replace />;
  }

  if (isPending || !isClient) {
    return <Navigate to={USER_HOME} replace />;
  }

  return <Outlet />;
}
