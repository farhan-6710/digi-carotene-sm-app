import { formatSyncAge } from "@/utils/growth/shared/syncAge";
import { Button } from "@/components/ui/button";

// Says when the numbers were last loaded, and warns when they are older than a day
export function GrowthStaleDataBanner({
  lastSyncedAt,
  isStale,
  onRefetch,
  refetchDisabled = false,
}) {
  if (!isStale) {
    return (
      <p className="text-sm text-muted-foreground">
        Last synced {formatSyncAge(lastSyncedAt)}
      </p>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-medium">
        Some data is still stale from {formatSyncAge(lastSyncedAt)}.
        Numbers below may be out of date — refetch to refresh.
      </p>
      {onRefetch ? (
        <Button
          type="button"
          variant="destructive-outline"
          size="sm"
          onClick={onRefetch}
          disabled={refetchDisabled}
        >
          Refetch data
        </Button>
      ) : null}
    </div>
  );
}
