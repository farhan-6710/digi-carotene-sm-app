import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTeamMember } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// The server's code for a team member who still has projects, tasks or plans
const STILL_LINKED = "TEAM_MEMBER_STILL_LINKED";

// Asks before deleting a team member. When they still have work, it asks a second time: end the work too?
export function DeleteTeamMemberDialog({ member, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();
  const [isStillLinked, setIsStillLinked] = useState(false);

  const changeOpen = (isOpen) => {
    setIsStillLinked(false);
    onOpenChange(isOpen);
  };

  // Delete the team member. params: { force: true } also ends and hands over their work
  const deleteMutation = useMutation({
    mutationFn: (params) => deleteTeamMember(member.id, params),
    onSuccess: () => {
      showToast("success", `"${member.member_name}" removed successfully.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      changeOpen(false);
      onDeleted();
    },
    onError: (error, params) => {
      if (error.code === STILL_LINKED && !params?.force) return setIsStillLinked(true);
      showToast("error", error.message);
      changeOpen(false);
    },
  });

  return (
    <>
      <ConfirmationModal
        open={open && !isStillLinked}
        onOpenChange={changeOpen}
        title="Remove Team Member?"
        description={`Remove "${member.member_name}" permanently? This action cannot be undone.`}
        confirmLabel="Remove"
        confirmVariant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />

      <ConfirmationModal
        open={open && isStillLinked}
        onOpenChange={changeOpen}
        title="End work and remove?"
        description={`"${member.member_name}" is still linked to projects, tasks, or plans. End those assignments, hand off ownership, and remove this team member?`}
        confirmLabel="End work and remove"
        confirmVariant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate({ force: true })}
      >
        <p className="text-sm font-medium text-destructive">
          Active projects they manage will be deactivated. Their tasks will be
          marked completed. Plans and seats will be ended or reassigned.
        </p>
      </ConfirmationModal>
    </>
  );
}
