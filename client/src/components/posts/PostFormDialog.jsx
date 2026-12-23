import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeletePostDialog } from "@/components/posts/DeletePostDialog";
import { PostForm } from "@/components/posts/PostForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Edits a post. New posts have their own page. onDeleted: runs after a delete, such as to leave the page
export function PostFormDialog({ post, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          <PostForm post={post} onClose={close} onDelete={() => setIsDeleteOpen(true)} />
        </DialogContent>
      </Dialog>

      <DeletePostDialog
        post={post}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => {
          close();
          onDeleted?.();
        }}
      />
    </>
  );
}
