import { RefreshCw } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// The title of the chat, with the refresh button
export function TaskChatHeader({
  title,
  description,
  onRefresh,
  isRefreshing,
  disabled,
}) {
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
          <LoadingSpinner className="size-3.5 text-current" />
        ) : (
          <RefreshCw className="size-3.5" />
        )}
        <span className="hidden sm:inline">Refresh</span>
      </Button>
    </div>
  );
}
