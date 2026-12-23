import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, MoreVertical } from "lucide-react";
import { Link } from "react-router";

import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import {
  statusColors,
  statusLabels,
  statusOptions,
  statusText,
} from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updatePostStatus } from "@/services/posts/postsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// One of today's posts, with a menu to change its status
export function TodaysPostRow({ row }) {
  const queryClient = useQueryClient();

  // Change the status. The button waits until the list shows it
  const changeStatus = useMutation({
    mutationFn: (status) => updatePostStatus(row.id, status),
    onSuccess: (_post, status) => {
      showToast("success", `Post marked as ${status}.`);
      return refreshPosts(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <div className="flex items-start gap-3 rounded-xl border border-transparent px-2 py-1.5 transition hover:bg-muted/40">
      <Link
        to={buildPostDetailPath(row.id)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div
          className={cn(
            "mt-2 size-2 shrink-0 rounded-full",
            statusColors[row.status],
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="truncate text-sm font-medium text-foreground">
              {row.label}
            </div>
            <div
              className={cn(
                "shrink-0 text-[10px] font-semibold uppercase tracking-wide",
                statusText[row.status],
              )}
            >
              {statusLabels[row.status]}
            </div>
          </div>
          <div className="mt-1 font-mono text-xs text-muted-foreground">
            {row.scheduleLabel}
          </div>
        </div>
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            disabled={changeStatus.isPending}
            aria-label={`Actions for ${row.label}`}
          >
            {changeStatus.isPending ? (
              <LoadingSpinner size="sm" className="text-current" />
            ) : (
              <MoreVertical className="size-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuLabel>Post status</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {statusOptions.map((status) => {
            const isSelected = row.status === status;

            return (
              <DropdownMenuItem
                key={status}
                className={cn(
                  statusText[status],
                  isSelected && "bg-muted/50 font-medium",
                )}
                onSelect={() => {
                  if (!isSelected) {
                    changeStatus.mutate(status);
                  }
                }}
              >
                <span className="flex-1">{statusLabels[status]}</span>
                {isSelected ? <Check className="size-3.5 opacity-70" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
