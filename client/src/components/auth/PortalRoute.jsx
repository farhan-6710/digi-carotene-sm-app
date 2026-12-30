import { Navigate, Outlet, useLocation } from "react-router";

import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";

// Opens its pages only for the people of one portal. Everyone else goes to their own start page.
// portal: "team", "client", or "none" for the pages of people who have no access yet
export function PortalRoute({ portal }) {
  const { loading, user, profile, hasProfileError, isTeam, isClient, homePath } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (hasProfileError) return <ProfileLoadError />;
  if (!user || !profile) return <Navigate to={buildLoginRedirect(location.pathname, location.search)} replace />;

  const ownPortal = isTeam ? "team" : isClient ? "client" : "none";
  return ownPortal === portal ? <Outlet /> : <Navigate to={homePath} replace />;
}
