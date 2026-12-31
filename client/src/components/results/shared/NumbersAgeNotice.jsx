import { Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatSyncAge } from "@/utils/results/shared/syncAge";

function getNextStep({ lastSyncedAt, isUpdating, hasFailed }) {
  if (isUpdating) return "The newest are loading now.";
  if (hasFailed) return "The newest did not load. Update them to try again.";
  return lastSyncedAt ? "Update them to see the newest." : "Update them to see how this account does.";
}

// How new the numbers are: a quiet line, or a notice when they are older than a day or were never loaded.
// onRefetch: adds the button. Leave it out where "Update numbers" already stands on the page
export function NumbersAgeNotice({ lastSyncedAt, isStale, isUpdating, hasFailed, onRefetch }) {
  if (!isStale) {
    return <p className="text-xs text-muted-foreground">Numbers updated {formatSyncAge(lastSyncedAt)}.</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md border border-attention-line bg-attention-soft px-4 py-2.5">
      <p role="status" className="flex min-w-0 items-start gap-2">
        <Clock className="mt-0.5 size-4 shrink-0 text-attention-text" aria-hidden="true" />
        {lastSyncedAt ? `These numbers are from ${formatSyncAge(lastSyncedAt)}.` : "No numbers yet."}{" "}
        {getNextStep({ lastSyncedAt, isUpdating, hasFailed })}
      </p>
      {onRefetch ? (
        <Button type="button" variant="outline" size="sm" onClick={onRefetch} disabled={isUpdating}>
          Update numbers
        </Button>
      ) : null}
    </div>
  );
}
