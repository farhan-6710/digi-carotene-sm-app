import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a project of any kind. deleteProject: the service function of that kind
export function DeleteProjectDialog({
  project,
  title,
  description,
  confirmLabel,
  deleteProject,
  open,
  onOpenChange,
  onDeleted,
}) {
  const queryClient = useQueryClient();

  // Delete the project, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(project.id),
    onSuccess: () => {
      showToast("success", `"${project.project_name}" removed successfully.`);
      refreshProjects(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
