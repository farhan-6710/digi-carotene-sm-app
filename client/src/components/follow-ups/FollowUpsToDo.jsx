import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { FollowUpForms } from "@/components/follow-ups/FollowUpForms";
import { FollowUpsFilters } from "@/components/follow-ups/FollowUpsFilters";
import { FollowUpsNumbers } from "@/components/follow-ups/FollowUpsNumbers";
import { FollowUpsTable } from "@/components/follow-ups/FollowUpsTable";
import { LeadsToCheck } from "@/components/follow-ups/LeadsToCheck";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import {
  FOLLOW_UP_KINDS,
  FOLLOW_UPS_DAY_PARAM,
  FOLLOW_UPS_ORDER_OPTIONS,
  FOLLOW_UPS_ORDER_PARAM,
  FOLLOW_UPS_SHOW_PARAM,
  SCOPE_ALL,
} from "@/constants/follow-ups/followUps";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useClearUrlParams } from "@/hooks/shared/useClearUrlParams";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchFollowUps } from "@/services/follow-ups/followUpsService";
import { buildFollowUpRows, orderFollowUpRows } from "@/utils/follow-ups/followUps";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { parseIsoDay } from "@/utils/shared/isoDay";

const ORDERS = FOLLOW_UPS_ORDER_OPTIONS.map((option) => option.value);

// The work of the day: how much there is, then who to contact, the most urgent first.
// leads: those of the chosen person, undefined until they are loaded. ownerId: null for everyone.
export function FollowUpsToDo({ leads, scope, ownerId, isReady }) {
  const [show] = useUrlParam(FOLLOW_UPS_SHOW_PARAM, "", FOLLOW_UP_KINDS);
  const [order, setOrder] = useUrlParam(FOLLOW_UPS_ORDER_PARAM, "urgent", ORDERS);
  const [dayParam, setDay] = useUrlParam(FOLLOW_UPS_DAY_PARAM, "");
  const clearFilters = useClearUrlParams([FOLLOW_UPS_ORDER_PARAM, FOLLOW_UPS_DAY_PARAM]);
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null);
  const day = parseIsoDay(dayParam) ? dayParam : null; // null is today

  // Fetch the work of the day using the follow-ups API
  const dayQuery = useQuery({
    queryKey: QUERY_KEYS.FOLLOW_UPS(ownerId, day),
    queryFn: () => fetchFollowUps(ownerId, day),
    enabled: isReady,
  });

  const leadsById = new Map((leads ?? []).map((lead) => [lead.id, lead]));
  const rows = dayQuery.data ? buildFollowUpRows(dayQuery.data) : [];
  const shownRows = orderFollowUpRows(rows, order, leadsById).filter(
    (row) =>
      (!show || row.kind === show) && matchesTableSearch(search, [row.lead.name, row.lead.phone_e164, row.note]),
  );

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
            <FollowUpsTable
              rows={shownRows}
              show={show}
              day={day}
              filters={
                <FollowUpsFilters
                  search={search}
                  onSearchChange={setSearch}
                  order={order}
                  onOrderChange={setOrder}
                  day={day}
                  onDayChange={setDay}
                  onClear={clearFilters}
                />
              }
              isFiltered={Boolean(search || show)}
              isLoading={dayQuery.isPending}
              showsOwner={scope === SCOPE_ALL}
              onOpen={setOpened}
            />
          </div>
        </>
      )}
      <FollowUpForms opened={opened} leadsById={leadsById} onClose={() => setOpened(null)} />
    </>
  );
}
