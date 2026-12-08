import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { SCOPE_ALL, SCOPE_ME, TODAY_TAB_PARAM } from "@/features/crm/constants/today";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import { useLeadsQuery } from "@/features/crm/hooks/useLeadsQuery";
import { useMyDayQuery } from "@/features/crm/hooks/useMyDayQuery";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { TodayScope, TodayTab } from "@/features/crm/types/todayTypes";
import { goingCold, noNextStep } from "@/features/crm/utils/todayUtils";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Scope, date, sub-tab and data of CRM → Today. */
export function useTodayPage() {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const { settings } = useCrmConfig();
  const members = useCrmMembers();
  const [params, setParams] = useSearchParams();
  // null until the user picks: then the CRM fallback owner (Settings → Assignment), else "me".
  const [scope, setScope] = useState<TodayScope | null>(null);
  const [date, setDate] = useState<string | null>(null);

  const canViewAll = canCrm("viewAllLeads");
  const wanted = canViewAll ? (scope ?? settings.fallback_owner_id ?? SCOPE_ME) : SCOPE_ME;
  const ownerId = wanted === SCOPE_ALL ? null : wanted === SCOPE_ME ? teamMemberId : wanted;
  const day = useMyDayQuery(ownerId, date);
  const leadsQuery = useLeadsQuery(false);
  const leads = useMemo(
    () => (ownerId ? leadsQuery.leads.filter((lead) => lead.owner_id === ownerId) : leadsQuery.leads),
    [leadsQuery.leads, ownerId],
  );
  const tab: TodayTab = params.get(TODAY_TAB_PARAM) === "activity" ? "activity" : "todo";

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
    setTab: (next: TodayTab) => setParams(next === "todo" ? {} : { [TODAY_TAB_PARAM]: next }, { replace: true }),
    reload: async () => {
      await Promise.all([day.reload(), leadsQuery.reload()]);
    },
  };
}
