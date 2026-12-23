import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteTaskAttachment } from "@/services/tasks/taskAttachmentsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a file of a task. file: null keeps it closed
export function DeleteAttachmentDialog({ file, taskId, onClose }) {
  const queryClient = useQueryClient();

  // Delete the file, then load the files again
  const deleteMutation = useMutation({
    mutationFn: () => deleteTaskAttachment(file.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_ATTACHMENTS(taskId) });
      showToast("success", "File deleted.");
    },
    onError: (error) => showToast("error", error.message),
    onSettled: onClose,
  });

  return (
    <ConfirmationModal
      open={file !== null}
      onOpenChange={onClose}
      title="Delete this file?"
      description={`"${file?.file_name ?? ""}" will be removed from the task.`}
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
