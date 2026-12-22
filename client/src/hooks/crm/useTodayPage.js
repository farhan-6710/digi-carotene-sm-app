import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { SCOPE_ALL, SCOPE_ME, TODAY_TAB_PARAM } from "@/constants/crm/today";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useMyDayQuery } from "@/hooks/crm/useMyDayQuery";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { fetchLeads } from "@/services/crm/leadsService";
import { goingCold, noNextStep } from "@/utils/crm/todayUtils";
import { usePermissions } from "@/hooks/shared/usePermissions";

const NO_LEADS = [];

/** Scope, date, sub-tab and data of CRM → Today. */
export function useTodayPage() {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const { settings } = useCrmConfig();
  const members = useCrmMembers();
  const [params, setParams] = useSearchParams();
  // null until the user picks: then the CRM fallback owner (Settings → Assignment), else "me".
  const [scope, setScope] = useState(null);
  const [date, setDate] = useState(null);

  const canViewAll = canCrm("viewAllLeads");
  const wanted = canViewAll ? (scope ?? settings.fallback_owner_id ?? SCOPE_ME) : SCOPE_ME;
  const ownerId = wanted === SCOPE_ALL ? null : wanted === SCOPE_ME ? teamMemberId : wanted;
  const day = useMyDayQuery(ownerId, date);
  // Fetch the leads using the leads API
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads });
  const allLeads = leadsQuery.data ?? NO_LEADS;
  const leads = useMemo(
    () => (ownerId ? allLeads.filter((lead) => lead.owner_id === ownerId) : allLeads),
    [allLeads, ownerId],
  );
  const tab = params.get(TODAY_TAB_PARAM) === "activity" ? "activity" : "todo";

  return {
    day,
    leads,
    leadsQuery,
    cold: goingCold(leads, settings.cold_after_days),
    noStep: noNextStep(leads),
    members,
    canViewAll,
    scope: wanted,
    setScope,
    date,
    setDate,
    tab,
    setTab: (next) => setParams(next === "todo" ? {} : { [TODAY_TAB_PARAM]: next }, { replace: true }),
    reload: async () => {
      await Promise.all([day.reload(), queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS })]);
    },
  };
}
