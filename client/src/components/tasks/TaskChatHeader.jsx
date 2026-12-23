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
    <div className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5">
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="touch-area relative shrink-0"
        onClick={onRefresh}
        disabled={disabled}
        title="Refresh"
        aria-label="Refresh"
      >
        {isRefreshing ? (
          <LoadingSpinner size="sm" />
        ) : (
          <RefreshCw aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
