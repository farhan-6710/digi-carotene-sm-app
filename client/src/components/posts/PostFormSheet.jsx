import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostFormFields } from "@/components/posts/PostFormFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { updatePost } from "@/services/posts/postsService";
import { findPostDateProblem, hasRequiredPostFields, toPostData, toPostForm } from "@/utils/posts/postFormUtils";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// Edits a post. New posts have their own page
export function PostFormSheet({ post, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toPostForm(post));
  const [form, setForm] = useState(savedForm);

  // Update the post. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => updatePost(post.id, toPostData(form)),
    onSuccess: () => {
      showToast("success", "Post saved.");
      void refreshPosts(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  const save = () => {
    const problem = findPostDateProblem(form);
    if (problem) return showToast("error", problem);
    saveMutation.mutate();
  };

  return (
    <FormSheet
      title="Edit post"
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={saveMutation.isPending}
      canSave={hasRequiredPostFields(form)}
      saveLabel="Save post"
      onSave={save}
      onClose={onClose}
    >
      <PostFormFields form={form} setForm={setForm} disabled={saveMutation.isPending} />
    </FormSheet>
  );
}
