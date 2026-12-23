import { Button } from "@/components/ui/button";
import { friendlyErrorText } from "@/utils/shared/friendlyErrorText";

// Says what went wrong. onRetry: shows "Try again"
export function ErrorBanner({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      <span>{friendlyErrorText(message)}</span>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
