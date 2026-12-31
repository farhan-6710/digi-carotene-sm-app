import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTaskFile } from "@/services/tasks/taskFilesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a file of a task. file: null keeps it closed
export function DeleteTaskFileDialog({ file, taskId, onClose }) {
  const queryClient = useQueryClient();

  // Delete the file, then load the files again
  const deleteMutation = useMutation({
    mutationFn: () => deleteTaskFile(file.id),
    onSuccess: async () => {
      showToast("success", "File deleted.");
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_FILES(taskId) });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={file !== null}
      onOpenChange={onClose}
      title="Delete this file?"
      description={`"${file?.file_name ?? ""}" will be gone for everyone. It can't be undone.`}
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
