import { Link, Navigate, Outlet } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";

// Opens its pages only with this permission, or with onlyAdmin only for admins. Everyone else goes to their home page,
// which they may always open. A role that changes closes an open page at once
export function PermissionRoute({ permission, onlyAdmin = false }) {
  const { homePath } = useAuth();
  const { isAdmin, can } = usePermission();
  const mayOpen = onlyAdmin ? isAdmin : can(permission);
  if (mayOpen) return <Outlet />;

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
