import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EndWorkDialog } from "@/components/team/EndWorkDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { STILL_HAS_WORK } from "@/constants/team/deleteTeamMember";
import { deleteTeamMember } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a team member. When they still have work, it asks a second time: end the work too?
export function DeleteTeamMemberDialog({ member, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();
  const [hasWork, setHasWork] = useState(false);

  const changeOpen = (isOpen) => {
    setHasWork(false);
    onOpenChange(isOpen);
  };

  // Delete the team member. params: { force: true } also ends and hands over their work
  const deleteMutation = useMutation({
    mutationFn: (params) => deleteTeamMember(member.id, params),
    onSuccess: () => {
      showToast("success", `"${member.member_name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      changeOpen(false);
      onDeleted();
    },
    onError: (error, params) => {
      if (error.code === STILL_HAS_WORK && !params?.force) return setHasWork(true);
      showToast("error", error.message);
      changeOpen(false);
    },
  });

  return (
    <>
      <ConfirmDialog
        open={open && !hasWork}
        onOpenChange={changeOpen}
        title={`Delete ${member.member_name}?`}
        description="They can no longer open the team portal. This cannot be undone."
        confirmLabel="Delete team member"
        confirmVariant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />
      <EndWorkDialog
        members={[member]}
        open={open && hasWork}
        onOpenChange={changeOpen}
        isDeleting={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate({ force: true })}
      />
    </>
  );
}
