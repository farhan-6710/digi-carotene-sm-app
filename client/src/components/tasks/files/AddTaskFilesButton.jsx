import { useMutation, useQueryClient } from "@tanstack/react-query";

import { UploadButton } from "@/components/shared/UploadButton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createTaskFile } from "@/services/tasks/taskFilesService";
import { showToast } from "@/utils/shared/showToast";
import { findFilesProblem } from "@/utils/tasks/taskFiles";

// Picks one or more files and adds them to the task. limits: what the server takes
export function AddTaskFilesButton({ taskId, fileCount, limits }) {
  const queryClient = useQueryClient();

  // Upload one file after the other, so that a small server never holds many. Those before a failed one stay
  const uploadMutation = useMutation({
    mutationFn: async (files) => {
      for (const file of files) {
        await createTaskFile(taskId, file).catch((error) => {
          throw new Error(`${file.name}: ${error.message}`);
        });
      }
    },
    onSuccess: (_data, files) => showToast("success", files.length === 1 ? "File added." : `${files.length} files added.`),
    onError: (error) => showToast("error", error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_FILES(taskId) }),
  });

  function uploadFiles(files) {
    const problem = findFilesProblem(files, limits, fileCount);
    if (problem) return showToast("error", problem);
    uploadMutation.mutate(files);
  }

  return (
    <UploadButton
      label="Add files"
      multiple
      accept={limits.endings.map((ending) => `.${ending}`).join()}
      isUploading={uploadMutation.isPending}
      onPick={uploadFiles}
      variant="outline"
      size="sm"
      className="shrink-0"
    />
  );
}
