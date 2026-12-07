import { Loader2, RefreshCw } from "lucide-react";

import type { TaskChatHeaderProps } from "@/features/tasks-management/types/taskChatParts";
import { Button } from "@/shared/ui/button";

export function TaskChatHeader({
  title,
  description,
  onRefresh,
  isRefreshing,
  disabled,
}: TaskChatHeaderProps) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0"
        onClick={onRefresh}
        disabled={disabled}
      >
        {isRefreshing ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RefreshCw className="size-3.5" />
        )}
        <span className="hidden sm:inline">Refresh</span>
      </Button>
    </div>
  );
}
