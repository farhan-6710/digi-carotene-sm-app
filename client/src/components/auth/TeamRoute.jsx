import { Navigate, Outlet, useLocation } from "react-router";

import {
  CLIENT_HOME,
  USER_HOME,
} from "@/constants/routes/authRoutes";
import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";
import { CenteredLoading } from "@/components/shared/CenteredLoading";

// Opens the team portal only for the team. Everyone else goes to their own start page
export function TeamRoute() {
  const { loading, user, isTeam, isClient, isPending, profile, hasProfileError } = useAuth();
  const location = useLocation();

  if (loading) {
    return <CenteredLoading />;
  }

  if (hasProfileError) {
    return <ProfileLoadError />;
  }

  if (!user || !profile) {
    return (
      <Navigate to={buildLoginRedirect(location.pathname, location.search)} replace />
    );
  }

  if (isPending || !isTeam) {
    return <Navigate to={isClient ? CLIENT_HOME : USER_HOME} replace />;
  }

  return <Outlet />;
}
