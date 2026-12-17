import type { ErrorBannerProps } from "@/shared/types/components";
import { Button } from "@/shared/ui/button";
import { friendlyErrorText } from "@/shared/utils/friendlyErrorText";

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
      <span>{friendlyErrorText(message)}</span>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}
