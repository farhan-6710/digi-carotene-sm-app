import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { sharedActivityColumns } from "@/services/crm/leadActivityColumns";

export async function fetchAllLeadMeetings() {
  const { data, error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .select(DB.LEAD_MEETINGS.SELECT)
    .order("from_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchLeadMeetings(leadId) {
  const { data, error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .select(DB.LEAD_MEETINGS.SELECT)
    .eq("lead_id", leadId)
    .order("from_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createLeadMeeting(leadId, input) {
  const title = input.title.trim();
  if (!title) throw new Error("Meeting title is required.");

  const { data, error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .insert({
      lead_id: leadId,
      title,
      description: input.description?.trim() || null,
      status: input.status,
      from_date: input.fromDate,
      from_time: input.fromTime,
      to_date: input.toDate,
      to_time: input.toTime,
      venue: input.venue,
      owner_id: input.ownerId ?? null,
      attendee_ids: input.attendeeIds ?? [],
      reminder_minutes: input.reminderMinutes ?? null,
      meeting_link: input.meetingLink?.trim() || null,
      outcome: input.outcome ?? null,
    })
    .select(DB.LEAD_MEETINGS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to create meeting.");
  return data;
}

export async function updateLeadMeeting(meetingId, input) {
  const cols = {};
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new Error("Meeting title is required.");
    cols.title = title;
  }
  if (input.description !== undefined) {
    cols.description = input.description?.trim() || null;
  }
  if (input.status !== undefined) cols.status = input.status;
  if (input.fromDate !== undefined) cols.from_date = input.fromDate;
  if (input.fromTime !== undefined) cols.from_time = input.fromTime;
  if (input.toDate !== undefined) cols.to_date = input.toDate;
  if (input.toTime !== undefined) cols.to_time = input.toTime;
  if (input.venue !== undefined) cols.venue = input.venue;
  if (input.attendeeIds !== undefined) cols.attendee_ids = input.attendeeIds;
  if (input.meetingLink !== undefined) cols.meeting_link = input.meetingLink?.trim() || null;
  Object.assign(cols, sharedActivityColumns(input));

  const { data, error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .update(cols)
    .eq("id", meetingId)
    .select(DB.LEAD_MEETINGS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to update meeting.");
  return data;
}

export async function deleteLeadMeeting(meetingId) {
  const { error } = await supabase
    .from(DB.LEAD_MEETINGS.TABLE)
    .delete()
    .eq("id", meetingId);

  if (error) throw new Error(error.message ?? "Failed to delete meeting.");
}
