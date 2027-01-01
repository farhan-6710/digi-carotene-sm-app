import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { useAuth } from "@/hooks/auth/useAuth";

// Above the account page, for a team member whose role opens no screen: why the portal is empty and who can help
export function NoScreenNotice() {
  const { access, homePath } = useAuth();

  if (homePath !== ACCOUNT_PATH) return null;

  return (
    <p role="status" className="mb-6 card-surface px-4 py-3">
      {access?.role_id
        ? `Your role "${access.role_name}" does not open any page yet. Ask an admin to change it.`
        : "You have no role yet, so there is nothing to open here. Ask an admin to give you one."}
    </p>
  );
}
