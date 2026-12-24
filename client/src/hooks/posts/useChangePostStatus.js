import { useMutation, useQueryClient } from "@tanstack/react-query";

import { statusLabels } from "@/constants/posts/postsManagement";
import { updatePostStatus } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// Changes the status of a post: mutate(status). It stays pending until the screen shows the new one
export function useChangePostStatus(postId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status) => updatePostStatus(postId, status),
    onSuccess: (_post, status) => {
      showToast("success", `Status changed to "${statusLabels[status]}".`);
      return refreshPosts(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
}
