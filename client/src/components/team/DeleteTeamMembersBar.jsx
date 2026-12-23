import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { EndWorkDialog } from "@/components/team/EndWorkDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTeamMembersWithoutWork, deleteTeamMembersWithWork } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// How many team members are selected, with the buttons to clear or delete them. Those who still have work are named in
// a second question
export function DeleteTeamMembersBar({ selectedMembers, onClear }) {
  const queryClient = useQueryClient();
  const [membersWithWork, setMembersWithWork] = useState([]);

  // When one fails, the ones before it are already gone, so always refresh. Clients show their account owner
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
  };

  // Delete the selected team members. Those who still have work stay, and the second question opens
  const deleteMutation = useMutation({
    mutationFn: () => deleteTeamMembersWithoutWork(selectedMembers.map((member) => member.id)),
    onSuccess: (idsWithWork) => {
      setMembersWithWork(selectedMembers.filter((member) => idsWithWork.includes(member.id)));
      if (idsWithWork.length > 0) return;
      showToast("success", "Selected team members deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: refresh,
  });

  // Delete those who still have work too: the server ends it and hands it over
  const endWorkMutation = useMutation({
    mutationFn: () => deleteTeamMembersWithWork(membersWithWork.map((member) => member.id)),
    onSuccess: () => {
      showToast("success", "Selected team members deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      refresh();
      setMembersWithWork([]);
    },
  });

  return (
    <>
      <BulkDeleteBar
        selectedCount={selectedMembers.length}
        singularLabel="team member"
        pluralLabel="team members"
        isDeleting={deleteMutation.isPending}
        onClear={onClear}
        onConfirmDelete={() => deleteMutation.mutateAsync()}
      />
      <EndWorkDialog
        members={membersWithWork}
        open={membersWithWork.length > 0}
        onOpenChange={() => setMembersWithWork([])}
        isDeleting={endWorkMutation.isPending}
        onConfirm={() => endWorkMutation.mutate()}
      />
    </>
  );
}
