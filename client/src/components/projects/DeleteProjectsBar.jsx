import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// How many projects are selected, with the buttons to clear or delete them.
// deleteByIds: the service function for this kind of project
export function DeleteProjectsBar({ selectedIds, onClear, deleteByIds, deletedMessage }) {
  const queryClient = useQueryClient();

  // Delete the selected projects. When one fails, the ones before it are already gone, so always refresh
  const deleteMutation = useMutation({
    mutationFn: () => deleteByIds(selectedIds),
    onSuccess: () => {
      showToast("success", deletedMessage);
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => void refreshProjects(queryClient),
  });

  return (
    <BulkDeleteBar
      selectedCount={selectedIds.length}
      singularLabel="project"
      pluralLabel="projects"
      isDeleting={deleteMutation.isPending}
      onClear={onClear}
      onConfirmDelete={() => deleteMutation.mutateAsync()}
    />
  );
}
