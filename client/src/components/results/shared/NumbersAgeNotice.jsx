import { Clock } from "lucide-react";

import { formatSyncAge } from "@/utils/results/shared/syncAge";

function getNextStep({ lastSyncedAt, isUpdating, hasFailed }) {
  if (isUpdating) return "The newest are loading now.";
  if (hasFailed) return "The newest did not load. Update them to try again.";
  return lastSyncedAt ? "Update them to see the newest." : "Update them to see how this account does.";
}

// How new the numbers are: a quiet line, or a notice when they are older than a day or were never loaded.
// The button "Update numbers" stands in the header of the page
export function NumbersAgeNotice({ lastSyncedAt, isStale, isUpdating, hasFailed }) {
  if (!isStale) {
    return <p className="text-xs text-muted-foreground">Numbers updated {formatSyncAge(lastSyncedAt)}.</p>;
  }

  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-md border border-attention-line bg-attention-soft px-4 py-2.5"
    >
      <Clock className="mt-0.5 size-4 shrink-0 text-attention-text" aria-hidden="true" />
      {lastSyncedAt ? `These numbers are from ${formatSyncAge(lastSyncedAt)}.` : "No numbers yet."}{" "}
      {getNextStep({ lastSyncedAt, isUpdating, hasFailed })}
    </p>
  );
}
