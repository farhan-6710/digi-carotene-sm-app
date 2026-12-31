import { Navigate, Outlet, useLocation, useMatches } from "react-router";

import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { useAuth } from "@/hooks/auth/useAuth";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";

// Opens its pages only for the people of one portal. Everyone else goes to their own start page.
// A page with onlyAppOwner does not exist for anybody but the owner of the app.
// portal: "team", "client", or "none" for the pages of people who have no access yet
export function PortalRoute({ portal }) {
  const { loading, user, profile, hasProfileError, isTeam, isClient, isAppOwner, homePath } = useAuth();
  const isOnlyForAppOwner = useMatches().some((match) => match.handle?.onlyAppOwner);
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (hasProfileError) return <ProfileLoadError />;
  if (isOnlyForAppOwner && !isAppOwner) return <NotFoundPage />;
  if (!user || !profile) return <Navigate to={buildLoginRedirect(location.pathname, location.search)} replace />;

  const ownPortal = isTeam ? "team" : isClient ? "client" : "none";
  return ownPortal === portal ? <Outlet /> : <Navigate to={homePath} replace />;
}
