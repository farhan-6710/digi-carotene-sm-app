import { CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { friendlyErrorText } from "@/utils/shared/friendlyErrorText";

// Says what went wrong. onRetry: shows "Try again"
export function ErrorBanner({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-destructive/20 bg-destructive/10 px-card py-2.5 text-destructive-foreground"
    >
      <span className="flex min-w-0 flex-1 basis-60 items-start gap-2 wrap-anywhere">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {friendlyErrorText(message)}
      </span>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
