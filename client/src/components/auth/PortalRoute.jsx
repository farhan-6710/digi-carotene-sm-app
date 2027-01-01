import { Outlet, useLocation, useMatches } from "react-router";

import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { Redirect } from "@/components/auth/Redirect";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { useAuth } from "@/hooks/auth/useAuth";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { buildLoginRedirect } from "@/utils/auth/authUrlParams";

// The portal of a person. Who is in the team and also a client belongs to the team
function getOwnPortal({ isTeam, isClient }) {
  if (isTeam) return "team";
  if (isClient) return "client";
  return "none";
}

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
  if (!user || !profile) return <Redirect to={buildLoginRedirect(location.pathname, location.search)} />;

  return getOwnPortal({ isTeam, isClient }) === portal ? <Outlet /> : <Redirect to={homePath} />;
}
