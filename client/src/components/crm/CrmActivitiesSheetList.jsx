import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { CrmActivitySheetGroup } from "@/components/crm/CrmActivitySheetGroup";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Input } from "@/components/ui/input";
import { crmActivitySheetConfig } from "@/constants/crm/crmActivitySheet";
import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadActivities } from "@/services/crm/leadActivitiesService";
import { buildCrmSheetActivities } from "@/utils/crm/crmActivitySheetUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The tasks, meetings and calls of all leads in the Work panel, with a search. It loads when the tab opens
export function CrmActivitiesSheetList({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [openExpanded, setOpenExpanded] = useState(true);
  const [closedExpanded, setClosedExpanded] = useState(false);

  // Fetch the activities using the lead activities API
  const activitiesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_ACTIVITIES,
    queryFn: fetchLeadActivities,
    select: buildCrmSheetActivities,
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
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative">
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
          className="h-9 pl-8"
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
            ? crmActivitySheetConfig.searchEmptyMessage
            : crmActivitySheetConfig.emptyMessage}
        </p>
      ) : (
        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          <CrmActivitySheetGroup
            label={crmActivitySheetConfig.openLabel}
            count={openActivities.length}
            expanded={openExpanded}
            onToggle={() => setOpenExpanded((open) => !open)}
            items={openActivities}
            emptyMessage={crmActivitySheetConfig.openEmptyMessage}
            onNavigate={onNavigate}
          />
          {closedActivities.length > 0 ? (
            <div className="mt-1 border-t border-border pt-1">
              <CrmActivitySheetGroup
                label={crmActivitySheetConfig.closedLabel}
                count={closedActivities.length}
                expanded={showClosed}
                onToggle={() => setClosedExpanded((open) => !open)}
                items={closedActivities}
                emptyMessage=""
                onNavigate={onNavigate}
              />
            </div>
          ) : null}
        </div>
      )}

      <TransitionLink
        to={LEADS_MANAGEMENT_PATH}
        onClick={onNavigate}
        className="mt-3 text-center text-xs font-medium text-primary hover:underline"
      >
        Open Leads Management
      </TransitionLink>
    </div>
  );
}
