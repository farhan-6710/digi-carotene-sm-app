import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { LeadActivityGroup } from "@/components/crm/LeadActivityGroup";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Input } from "@/components/ui/input";
import { ALL_ACTIVITIES_TEXTS } from "@/constants/crm/allActivities";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadActivities } from "@/services/crm/leadActivitiesService";
import { buildActivityRows } from "@/utils/crm/allActivitiesUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The tasks, meetings and calls of all leads, with a search. It loads when the tab opens
export function AllLeadActivities() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openExpanded, setOpenExpanded] = useState(true);
  const [closedExpanded, setClosedExpanded] = useState(false);

  // Fetch the activities using the lead activities API
  const activitiesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_ACTIVITIES,
    queryFn: fetchLeadActivities,
    select: buildActivityRows,
  });
  const found = (activitiesQuery.data ?? []).filter((row) =>
    matchesTableSearch(searchQuery, [row.title, row.leadName, row.kind, row.meta]),
  );
  const openActivities = found.filter((row) => row.isOpen);
  const closedActivities = found.filter((row) => !row.isOpen);

  // A search that only finds closed activities opens that group
  const showClosed =
    closedExpanded || (openActivities.length === 0 && closedActivities.length > 0 && Boolean(searchQuery.trim()));

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="relative sm:max-w-xs">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search activities"
          disabled={activitiesQuery.isPending}
          className="pl-8"
          aria-label="Search CRM activities"
        />
      </div>

      {activitiesQuery.isError ? (
        <div className="mt-3">
          <ErrorBanner message={activitiesQuery.error.message} onRetry={() => void activitiesQuery.refetch()} />
        </div>
      ) : null}

      {activitiesQuery.isPending ? (
        <div className="mt-3">
          <RowsSkeleton rows={5} />
        </div>
      ) : activitiesQuery.isLoadingError ? null : found.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
          {searchQuery.trim()
            ? ALL_ACTIVITIES_TEXTS.searchEmptyMessage
            : ALL_ACTIVITIES_TEXTS.emptyMessage}
        </p>
      ) : (
        <div className="mt-2">
          <LeadActivityGroup
            label={ALL_ACTIVITIES_TEXTS.openLabel}
            count={openActivities.length}
            expanded={openExpanded}
            onToggle={() => setOpenExpanded((open) => !open)}
            items={openActivities}
            emptyMessage={ALL_ACTIVITIES_TEXTS.openEmptyMessage}
          />
          {closedActivities.length > 0 ? (
            <div className="mt-1 border-t border-border pt-1">
              <LeadActivityGroup
                label={ALL_ACTIVITIES_TEXTS.closedLabel}
                count={closedActivities.length}
                expanded={showClosed}
                onToggle={() => setClosedExpanded((open) => !open)}
                items={closedActivities}
                emptyMessage=""
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
