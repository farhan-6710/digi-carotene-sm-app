import { useCallback } from "react";

import type { MyDayData } from "@/features/crm/types/timelineTypes";
import { addDaysToDate, istDateString } from "@/features/crm/utils/istDateUtils";
import {
  fetchDueFollowUps,
  fetchMeetingsOn,
  fetchUncontactedLeads,
} from "@/services/crm/myDayService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: MyDayData = { overdue: [], dueToday: [], newLeads: [], meetings: [] };

/**
 * Work for one day. `date` null = today: overdue, due today, new uncontacted, meetings.
 * A picked date shows only what falls on that date. `ownerId` null = everyone visible.
 */
export function useMyDayQuery(ownerId: string | null, date: string | null) {
  const load = useCallback(async (): Promise<MyDayData> => {
    const day = date ?? istDateString();
    const dayStart = new Date(`${day}T00:00:00+05:30`).getTime();
    const dayEnd = new Date(`${addDaysToDate(day, 1)}T00:00:00+05:30`).getTime();
    const split = date ? dayStart : Date.now();
    const [due, newLeads, meetings] = await Promise.all([
      fetchDueFollowUps(ownerId, new Date(dayEnd).toISOString()),
      date ? Promise.resolve([]) : fetchUncontactedLeads(ownerId),
      fetchMeetingsOn(day, ownerId),
    ]);
    const dueAt = (value: string | null) => (value ? new Date(value).getTime() : null);
    return {
      overdue: date ? [] : due.filter((row) => (dueAt(row.due_at) ?? Infinity) < split),
      dueToday: due.filter((row) => (dueAt(row.due_at) ?? -Infinity) >= split),
      newLeads: newLeads.filter((lead) => lead.deleted_at === null),
      meetings: meetings.filter((meeting) => meeting.lead?.deleted_at == null),
    };
  }, [ownerId, date]);

  return useFetch(load, EMPTY);
}
