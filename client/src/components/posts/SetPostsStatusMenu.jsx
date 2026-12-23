import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { updatePostStatuses } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// "Set status" above a list with ticked posts: gives all of them the same status, after a question.
// On a phone it is as wide as the row of buttons below it
export function SetPostsStatusMenu({ selectedIds, onDone }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(null);
  const count = selectedIds.length === 1 ? "1 post" : `${selectedIds.length} posts`;

  // Change the status of the ticked posts. The question stays until the list shows it
  const changeStatus = useMutation({
    mutationFn: () => updatePostStatuses(selectedIds, status),
    onSuccess: async ({ changed }) => {
      const isAll = changed === selectedIds.length;
      showToast(
        isAll ? "success" : "info",
        isAll
          ? `${count} set to "${statusLabels[status]}".`
          : `${changed} of ${count} changed. The others already had this status, or they are gone.`,
      );
      await refreshPosts(queryClient);
      setStatus(null);
      onDone();
    },
    // Many posts are changed in groups, so some can be changed already: load the list again
    onError: (error) => {
      showToast("error", error.message);
      void refreshPosts(queryClient);
    },
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="sm" className="max-sm:w-full">
            Set status
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {statusOptions.map((option) => (
            <DropdownMenuItem key={option} onSelect={() => setStatus(option)}>
              {statusLabels[option]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={status !== null}
        onOpenChange={() => setStatus(null)}
        title={`Set ${count} to "${statusLabels[status] ?? ""}"?`}
        description={
          status === "posted"
            ? "Now is saved as the time they were posted. If a post went out earlier, open it and change that time."
            : "Posts that were already posted lose their posted date."
        }
        confirmLabel="Set status"
        loading={changeStatus.isPending}
        onConfirm={() => changeStatus.mutate()}
      />
    </>
  );
}
