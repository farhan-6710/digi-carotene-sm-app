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
import { useChangePostStatus } from "@/hooks/posts/useChangePostStatus";
import { cn } from "@/lib/utils";

// The status of a post as a button that opens the list of statuses to change it.
// hasSteps: with the small bar of steps, off in the top card of a post, where a larger one stands and the buttons are higher
export function PostStatusMenu({ post, hasSteps = true }) {
  const changeStatus = useChangePostStatus(post.id);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={hasSteps ? "sm" : "default"}
          className={cn("font-normal", hasSteps && "h-auto min-h-8.5 py-1 text-left")}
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
