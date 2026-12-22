import { useCallback, useState } from "react";

import { updatePostStatus } from "@/services/posts/postMutationsService";
import { showToast } from "@/utils/shared/showToast";

export function useTeamDashboardPostStatusChange() {
  const [updatingPostId, setUpdatingPostId] = useState(null);

  const changeStatus = useCallback(
    async (postId, status, currentStatus, onSuccess) => {
      if (status === currentStatus) {
        return;
      }

      setUpdatingPostId(postId);

      try {
        await updatePostStatus(postId, status);
        onSuccess(postId, status);
        showToast("success", `Post marked as ${status}.`);
      } catch (err) {
        showToast(
          "error",
          err instanceof Error ? err.message : "Failed to update post status.",
        );
      } finally {
        setUpdatingPostId(null);
      }
    },
    [],
  );

  return { changeStatus, updatingPostId };
}
