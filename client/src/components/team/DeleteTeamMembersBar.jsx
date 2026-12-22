import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTeamMembersByIds } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// How many team members are selected, with the buttons to clear or delete them
export function DeleteTeamMembersBar({ selectedIds, onClear }) {
  const queryClient = useQueryClient();

  // Delete the selected team members. When one fails, the ones before it are already gone, so always refresh
  const deleteMutation = useMutation({
    mutationFn: () => deleteTeamMembersByIds(selectedIds),
    onSuccess: () => {
      showToast("success", "Selected team members deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
    },
  });

  return (
    <BulkDeleteBar
      selectedCount={selectedIds.length}
      singularLabel="team member"
      pluralLabel="team members"
      isDeleting={deleteMutation.isPending}
      onClear={onClear}
      onConfirmDelete={() => deleteMutation.mutateAsync()}
    />
  );
}
