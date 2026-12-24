import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { updatePostStatus } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// The status of a post as a button that opens the list of statuses to change it.
// hasSteps: with the small bar of steps, off where a larger one stands next to it
export function PostStatusMenu({ post, hasSteps = true }) {
  const queryClient = useQueryClient();

  // Change the status. The button waits until the list shows it
  const changeStatus = useMutation({
    mutationFn: (status) => updatePostStatus(post.id, status),
    onSuccess: (_post, status) => {
      showToast("success", `Status changed to "${statusLabels[status]}".`);
      return refreshPosts(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-auto min-h-8.5 py-1 text-left font-normal"
          disabled={changeStatus.isPending}
          aria-label={`Status: ${statusLabels[post.status]}. Change it`}
        >
          {/* On a phone only the words, because the bar would push them to a second line */}
          {hasSteps ? (
            <StatusLabel
              label={statusLabels[post.status]}
              {...POST_STEPS[post.status]}
              className="max-sm:[&>[aria-hidden]]:hidden"
            />
          ) : (
            statusLabels[post.status]
          )}
          {changeStatus.isPending ? (
            <LoadingSpinner size="sm" className="text-current" />
          ) : (
            <ChevronDown className="opacity-60" aria-hidden="true" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>Change status</DropdownMenuLabel>
        {statusOptions.map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={status === post.status}
            onSelect={() => changeStatus.mutate(status)}
          >
            <span className="flex-1">{statusLabels[status]}</span>
            {status === post.status ? <Check aria-hidden="true" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
