import { Navigate, Outlet, useLocation } from "react-router";

import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";

// Opens the waiting page and "Create organisation" only for people who have no access yet
export function UserRoute() {
  const { loading, user, profile, isTeam, isClient, homePath, hasProfileError } = useAuth();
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
    return <Navigate to={homePath} replace />;
  }

  if (isClient) {
    return <Navigate to={CLIENT_HOME} replace />;
  }

  return <Outlet />;
}
