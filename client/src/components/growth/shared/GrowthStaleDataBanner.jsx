import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatSyncAge } from "@/utils/growth/shared/syncAge";

// How new the numbers are: a quiet line, or a notice when they are older than a day or were never loaded.
// onRefetch: adds the button. Leave it out where "Update numbers" already stands on the page
export function GrowthStaleDataBanner({ lastSyncedAt, isStale, onRefetch, refetchDisabled = false }) {
  if (!isStale) {
    return <p className="text-xs text-muted-foreground">Numbers updated {formatSyncAge(lastSyncedAt)}.</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-attention-line bg-attention-soft px-4 py-2.5">
      <p role="status" className="flex min-w-0 items-start gap-2">
        <Clock className="mt-0.5 size-4 shrink-0 text-attention-text" aria-hidden="true" />
        {lastSyncedAt
          ? `These numbers are from ${formatSyncAge(lastSyncedAt)}. Update them to see the newest.`
          : "No numbers yet. Update them to see how this account does."}
      </p>
      {onRefetch ? (
        <Button type="button" variant="outline" size="sm" onClick={onRefetch} disabled={refetchDisabled}>
          Update numbers
        </Button>
      ) : null}
    </div>
  );
}
