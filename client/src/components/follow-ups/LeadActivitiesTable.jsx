import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import {
  ACTIVITIES_TABLE,
  ACTIVITY_KIND_LABELS,
  ACTIVITY_KIND_OPTIONS,
  ACTIVITY_STATUS_OPTIONS,
} from "@/constants/follow-ups/leadActivitiesTable";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useClearUrlParams } from "@/hooks/shared/useClearUrlParams";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchLeadActivities } from "@/services/leads/leadActivitiesService";
import { buildActivityRows } from "@/utils/follow-ups/leadActivityRows";
import { formatIstDate } from "@/utils/leads/leadFormats";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const KINDS = ACTIVITY_KIND_OPTIONS.map((option) => option.value);
const STATUSES = ACTIVITY_STATUS_OPTIONS.map((option) => option.value);

// The tasks, calls and meetings of all leads the user may see. It loads when the tab opens
export function LeadActivitiesTable() {
  const [kind, setKind] = useUrlParam("kind", "all", KINDS);
  const [status, setStatus] = useUrlParam("status", "all", STATUSES);
  const clearFilters = useClearUrlParams(["kind", "status"]);
  const [search, setSearch] = useState("");
  const { gridClass, columns } = ACTIVITIES_TABLE;

  // Fetch the activities using the lead activities API
  const activitiesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_ACTIVITIES,
    queryFn: fetchLeadActivities,
    select: buildActivityRows,
  });
  const activities = (activitiesQuery.data ?? []).filter(
    (row) =>
      (kind === "all" || row.kind === kind) &&
      (status === "all" || row.isOpen === (status === "open")) &&
      matchesTableSearch(search, [row.title, row.leadName]),
  );
  const activeCount = (kind === "all" ? 0 : 1) + (status === "all" ? 0 : 1);

  return (
    <>
      {activitiesQuery.error ? (
        <ErrorBanner message={activitiesQuery.error.message} onRetry={() => void activitiesQuery.refetch()} />
      ) : null}
      {activitiesQuery.isLoadingError ? null : (
        <DataTable
          title="Tasks, calls and meetings"
          description="What is still open comes first."
          count={activitiesQuery.isPending ? undefined : activities.length}
          toolbar={
            <TableFilters
              activeCount={activeCount}
              onClear={clearFilters}
              search={<TableSearchInput value={search} onChange={setSearch} placeholder="Search titles and leads" />}
            >
              <FilterSelect label="Type" value={kind} options={ACTIVITY_KIND_OPTIONS} onChange={setKind} defaultValue="all" />
              <FilterSelect
                label="Status"
                value={status}
                options={ACTIVITY_STATUS_OPTIONS}
                onChange={setStatus}
                defaultValue="all"
              />
            </TableFilters>
          }
          gridClass={gridClass}
          columns={columns}
          isLoading={activitiesQuery.isPending}
          isEmpty={activities.length === 0}
          emptyPicture={search || activeCount > 0 ? "nothing-found" : "no-follow-ups"}
          emptyMessage={
            search || activeCount > 0
              ? "Nothing matches. Change the search or the filters."
              : "Nothing here yet. Add a task or log a call on the page of a lead."
          }
        >
          {activities.map((activity) => (
            <DataTableRow
              key={activity.id}
              to={buildLeadDetailPath(activity.leadId)}
              className={gridClass}
            >
              <p className="font-semibold [overflow-wrap:anywhere]">{activity.title}</p>
              <p className="[overflow-wrap:anywhere]">{activity.leadName}</p>
              <p>{ACTIVITY_KIND_LABELS[activity.kind]}</p>
              <div>
                <span className="block">
                  {activity.date ? formatIstDate(`${activity.date}T12:00:00+05:30`) : "No day"}
                  {activity.time ? keepTimeTogether(`, ${activity.time}`) : ""}
                </span>
                <span className="block text-xs text-muted-foreground">{activity.hint}</span>
              </div>
              <div>
                <StatusLabel label={activity.isOpen ? "Open" : "Done"} isOn={activity.isOpen} />
              </div>
            </DataTableRow>
          ))}
        </DataTable>
      )}
    </>
  );
}
