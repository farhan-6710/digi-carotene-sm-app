import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a project of any kind. deleteProject: the service function of that kind.
// onDeleted: runs after a delete, such as to leave the page
export function DeleteProjectDialog({ project, deleteProject, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the project, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(project.id),
    onSuccess: () => {
      showToast("success", `"${project.project_name}" deleted.`);
      refreshProjects(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete "${project.project_name}"?`}
      description="Its tasks are deleted too. This cannot be undone. To end a project and keep its history, make it inactive instead."
      confirmLabel="Delete project"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
