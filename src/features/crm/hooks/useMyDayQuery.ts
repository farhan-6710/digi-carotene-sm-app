import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { MyDayData } from "@/features/crm/types/timelineTypes";
import { addDaysToDate, istDateString } from "@/features/crm/utils/istDateUtils";
import {
  fetchDueFollowUps,
  fetchMeetingsOn,
  fetchUncontactedLeads,
} from "@/services/crm/myDayService";
import { useFetch } from "@/shared/hooks/useFetch";
import { usePermissions } from "@/shared/hooks/usePermissions";

const EMPTY: MyDayData = { overdue: [], dueToday: [], newLeads: [], meetings: [] };

/** Overdue, due today, new uncontacted and today's meetings. Managers can switch to everyone. */
export function useMyDayQuery() {
  const { teamMemberId } = useAuth();
  const { canCrm } = usePermissions();
  const [everyone, setEveryone] = useState(false);
  const canViewAll = canCrm("viewAllLeads");
  const ownerId = everyone && canViewAll ? null : teamMemberId;

  const load = useCallback(async (): Promise<MyDayData> => {
    const today = istDateString();
    const tomorrowStart = new Date(`${addDaysToDate(today, 1)}T00:00:00+05:30`).toISOString();
    const now = Date.now();
    const [due, newLeads, meetings] = await Promise.all([
      fetchDueFollowUps(ownerId, tomorrowStart),
      fetchUncontactedLeads(ownerId),
      fetchMeetingsOn(today, ownerId),
    ]);
    return {
      overdue: due.filter((row) => row.due_at !== null && new Date(row.due_at).getTime() < now),
      dueToday: due.filter((row) => row.due_at !== null && new Date(row.due_at).getTime() >= now),
      newLeads: newLeads.filter((lead) => lead.deleted_at === null),
      meetings: meetings.filter((meeting) => meeting.lead?.deleted_at == null),
    };
  }, [ownerId]);

  const query = useFetch(load, EMPTY);
  return { ...query, data: query.data, everyone, setEveryone, canViewAll };
}
