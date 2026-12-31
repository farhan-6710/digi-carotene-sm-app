import { useAuth } from "@/hooks/auth/useAuth";
import { can, getScope } from "@/utils/shared/permissions";

// What the signed-in team member may do, from their role in Settings → Roles. The server checks it again.
// can("projects.create") for a screen or "Add", can("projects.update", project) for one record
export function usePermission() {
  const { access, teamMemberId, isAppOwner } = useAuth();

  return {
    isAdmin: Boolean(access?.is_admin),
    isAppOwner,
    can: (permission, record) => can(access, permission, record, teamMemberId),
    getScope: (permission) => getScope(access, permission),
  };
}
