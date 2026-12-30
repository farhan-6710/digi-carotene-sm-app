import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { FollowUpForms } from "@/components/follow-ups/FollowUpForms";
import { FollowUpsFilters } from "@/components/follow-ups/FollowUpsFilters";
import { FollowUpsNumbers } from "@/components/follow-ups/FollowUpsNumbers";
import { FollowUpsTableRow } from "@/components/follow-ups/FollowUpsTableRow";
import { LeadsToCheck } from "@/components/follow-ups/LeadsToCheck";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import {
  FOLLOW_UP_KINDS,
  FOLLOW_UPS_DAY_PARAM,
  FOLLOW_UPS_GRID_CLASS,
  FOLLOW_UPS_ORDER_OPTIONS,
  FOLLOW_UPS_ORDER_PARAM,
  FOLLOW_UPS_OWNER_GRID_CLASS,
  FOLLOW_UPS_SHOW_PARAM,
  FOLLOW_UPS_TITLES,
  SCOPE_ALL,
} from "@/constants/follow-ups/followUps";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchFollowUps } from "@/services/follow-ups/followUpsService";
import { buildFollowUpRows, orderFollowUpRows } from "@/utils/follow-ups/followUps";
import { formatIstDate } from "@/utils/leads/leadFormats";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { parseUrlDateParam } from "@/utils/shared/isoDay";

const ORDERS = FOLLOW_UPS_ORDER_OPTIONS.map((option) => option.value);

// The work of the day: how much there is, then who to contact, the most urgent first.
// leads: those of the chosen person, undefined until they are loaded. ownerId: null for everyone.
export function FollowUpsToDo({ leads, scope, ownerId, isReady }) {
  const members = useCrmMembers();
  const [show] = useUrlParam(FOLLOW_UPS_SHOW_PARAM, "", FOLLOW_UP_KINDS);
  const [order, setOrder] = useUrlParam(FOLLOW_UPS_ORDER_PARAM, "urgent", ORDERS);
  const [dayParam, setDay] = useUrlParam(FOLLOW_UPS_DAY_PARAM, "");
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null);
  const day = parseUrlDateParam(dayParam) ? dayParam : null; // null is today

  // Fetch the work of the day using the follow-ups API
  const dayQuery = useQuery({
    queryKey: QUERY_KEYS.TODAY(ownerId, day),
    queryFn: () => fetchFollowUps(ownerId, day),
    enabled: isReady,
  });

  const showsOwner = scope === SCOPE_ALL;
  const isLoading = dayQuery.isPending || (showsOwner && members.isLoading);
  const gridClass = showsOwner ? FOLLOW_UPS_OWNER_GRID_CLASS : FOLLOW_UPS_GRID_CLASS;
  const leadsById = new Map((leads ?? []).map((lead) => [lead.id, lead]));
  const rows = dayQuery.data ? buildFollowUpRows(dayQuery.data) : [];
  const shownRows = orderFollowUpRows(rows, order, leadsById).filter(
    (row) =>
      (!show || row.kind === show) && matchesTableSearch(search, [row.lead.name, row.lead.phone_e164, row.note]),
  );
  const dayText = day ? `on ${formatIstDate(`${day}T12:00:00+05:30`)}` : "today";

  return (
    <>
      {dayQuery.error ? <ErrorBanner message={dayQuery.error.message} onRetry={() => void dayQuery.refetch()} /> : null}
      {dayQuery.isLoadingError ? null : (
        <>
          <FollowUpsNumbers rows={rows} show={show} day={day} isLoading={dayQuery.isPending} />
          {/* Stays while its content comes and goes with another person or day, so it comes in only once */}
          <FadeIn className="empty:hidden">
            {leads && !day ? <LeadsToCheck leads={leads} scope={scope} /> : null}
          </FadeIn>
          <div>
            <DataTable
              title={show && !day ? FOLLOW_UPS_TITLES[show] : `To do ${dayText}`}
              count={isLoading ? undefined : shownRows.length}
              actions={
                <FollowUpsFilters
                  search={search}
                  onSearchChange={setSearch}
                  order={order}
                  onOrderChange={setOrder}
                  day={day}
                  onDayChange={setDay}
                />
              }
              gridClass={gridClass}
              columns={[
                { label: "Lead" },
                { label: "Date" },
                { label: "Note" },
                ...(showsOwner ? [{ label: "Owner" }] : []),
                { label: "Actions", align: "right" },
              ]}
              isLoading={isLoading}
              isEmpty={shownRows.length === 0}
              emptyPicture={search || show ? "nothing-found" : "all-caught-up"}
              emptyMessage={
                search || show ? "Nothing matches. Change the search or the filters." : `All caught up. Nothing to do ${dayText}.`
              }
            >
              {shownRows.map((row) => (
                <FollowUpsTableRow
                  key={row.id}
                  row={row}
                  ownerName={showsOwner ? members.memberName(row.ownerId) : null}
                  gridClass={gridClass}
                  onOpen={setOpened}
                />
              ))}
            </DataTable>
          </div>
        </>
      )}
      <FollowUpForms opened={opened} leadsById={leadsById} onClose={() => setOpened(null)} />
    </>
  );
}
