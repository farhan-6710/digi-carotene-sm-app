import type { MyDayMeeting } from "@/features/crm/types/timelineTypes";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Lead meetings with their lead, newest date first. RLS limits what each role sees. */
export async function fetchCrmMeetings(): Promise<MyDayMeeting[]> {
  const { data, error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .select(DB.CRM_MY_DAY.MEETING_SELECT)
    .order("from_date", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []) as unknown as MyDayMeeting[];
}
