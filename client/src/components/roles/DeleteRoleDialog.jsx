import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { Users } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteRole } from "@/services/roles/rolesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a role. A role that people still have can't be deleted: it says so and opens those people
export function DeleteRoleDialog({ role, onClose }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Delete the role using the roles API
  const deleteMutation = useMutation({
    mutationFn: () => deleteRole(role.id),
    onSuccess: () => {
      showToast("success", `"${role.name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  if (role.member_count > 0) {
    return (
      <ConfirmationModal
        open
        onOpenChange={onClose}
        icon={Users}
        type="warning"
        title={`${role.name} can't be deleted yet`}
        description={
          role.member_count === 1
            ? "1 person has this role. Give them another role first."
            : `${role.member_count} people have this role. Give them another role first.`
        }
        confirmLabel={role.member_count === 1 ? "See this person" : "See these people"}
        onConfirm={() => navigate(`${TEAM_PATH}?role=${role.id}`)}
      />
    );
  }

  return (
    <DeleteConfirmationModal
      open
      onOpenChange={onClose}
      title={`Delete ${role.name}?`}
      description="Nobody has this role. This cannot be undone."
      confirmLabel="Delete role"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
