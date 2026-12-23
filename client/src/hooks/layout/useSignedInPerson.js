import { teamMemberRoleLabel } from "@/constants/team/teamMemberRoles";
import { useAuth } from "@/hooks/auth/useAuth";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { getUserAvatarUrl, getUserDisplayName, getUserEmail } from "@/utils/auth/authUserDisplay";

// The signed-in person as the header and the sidebar show them. In the client portal the client stands in place of the role
export function useSignedInPerson() {
  const { user, teamRole, isClient } = useAuth();
  const { clientQuery } = useOwnClient();

  return {
    name: getUserDisplayName(user),
    email: getUserEmail(user),
    picture: getUserAvatarUrl(user),
    role: isClient ? (clientQuery.data?.client_name ?? "Client") : teamMemberRoleLabel(teamRole),
  };
}
