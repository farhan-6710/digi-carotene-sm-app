import { Link, Navigate, Outlet, useMatches } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";

// Opens a page of the team portal only for who may see it: its line in teamRoutes names the permission, or onlyAdmin.
// Everyone else goes to their home page, which they may always open. A role that changes closes an open page at once
export function PermissionRoute() {
  const { homePath } = useAuth();
  const { isAdmin, can } = usePermission();
  const needed = useMatches().find((match) => match.handle)?.handle;

  // A page that names nothing is open for the whole team. PortalRoute has checked the owner of the app
  if (!needed || needed.onlyAppOwner) return <Outlet />;
  if (needed.onlyAdmin ? isAdmin : can(needed.permission)) return <Outlet />;

  return (
    <>
      <Navigate to={homePath} replace />
      {/* Only seen by who has typed something in a form and chose "Keep editing" instead of leaving */}
      <FadeIn as="p">
        Your role does not open this page any more.{" "}
        <Link to={homePath} className="font-semibold text-primary hover:underline">
          Go to your start page
        </Link>
      </FadeIn>
    </>
  );
}
