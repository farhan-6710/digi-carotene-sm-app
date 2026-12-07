import type { MyDayFollowUp, MyDayMeeting, MyDayNewLead } from "@/features/crm/types/timelineTypes";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Pending follow-ups due before `untilIso` (overdue + today). `ownerId` null = everyone visible. */
export async function fetchDueFollowUps(
  ownerId: string | null,
  untilIso: string,
): Promise<MyDayFollowUp[]> {
  let query = supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .select(DB.CRM_MY_DAY.FOLLOW_UP_SELECT)
    .eq("status", "pending")
    .lte("due_at", untilIso)
    .order("due_at", { ascending: true })
    .limit(500);
  if (ownerId) query = query.eq("owner_id", ownerId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as MyDayFollowUp[];
}

/** New leads nobody has called or met yet. */
export async function fetchUncontactedLeads(ownerId: string | null): Promise<MyDayNewLead[]> {
  let query = supabase
    .from(DB.LEADS.TABLE)
    .select(DB.CRM_MY_DAY.NEW_LEAD_SELECT)
    .eq("stage", "new")
    .is("first_contacted_at", null)
    .is("deleted_at", null)
    .order("created_at", { ascending: true })
    .limit(200);
  if (ownerId) query = query.eq("owner_id", ownerId);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as MyDayNewLead[];
}

/** Open meetings on an IST date where the member is the assignee or an attendee. */
export async function fetchMeetingsOn(
  date: string,
  memberId: string | null,
): Promise<MyDayMeeting[]> {
  let query = supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .select(DB.CRM_MY_DAY.MEETING_SELECT)
    .eq("from_date", date)
    .neq("status", "completed")
    .limit(200);
  if (memberId) query = query.or(`owner_id.eq.${memberId},attendee_ids.cs.{${memberId}}`);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as MyDayMeeting[];
}
