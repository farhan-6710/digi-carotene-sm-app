import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostFormFields } from "@/components/posts/PostFormFields";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { updatePost } from "@/services/posts/postsService";
import { findPostDateProblem, hasRequiredPostFields, toPostData, toPostForm } from "@/utils/posts/postFormUtils";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside PostFormDialog
export function PostForm({ post, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toPostForm(post));

  // Update the post. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => updatePost(post.id, toPostData(form)),
    onSuccess: () => {
      showToast("success", `"${form.postTitle.trim() || "Post"}" updated successfully.`);
      void refreshPosts(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  const save = () => {
    const problem = findPostDateProblem(form);
    if (problem) return showToast("error", problem);
    saveMutation.mutate();
  };

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>Edit Post</DialogTitle>
        <DialogDescription>Update project, title, platforms, schedule, status, and publish details.</DialogDescription>
      </DialogHeader>

      <PostFormFields form={form} setForm={setForm} disabled={isSaving} />

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        <Button variant="destructive-outline" onClick={onDelete} className="mr-auto" disabled={isSaving}>
          Remove Post
        </Button>
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={save} disabled={!hasRequiredPostFields(form) || isSaving} className="rounded-full">
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </DialogFooter>
    </>
  );
}
