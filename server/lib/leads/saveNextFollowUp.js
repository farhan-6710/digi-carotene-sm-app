import { cleanText } from "../cleanText";
import { isFilled } from "../isFilled";

// The columns of a follow-up on this day and time. A note that was not sent is undefined, and the saved note stays
export const toFollowUpColumns = ({ date, time, note }) => ({
  follow_up_date: date,
  follow_up_time: isFilled(time) ? time.trim() : "",
  note: note === undefined ? undefined : cleanText(note),
});

// Move the earliest open follow-up of a lead to this day and time, or make one.
// False when the follow-up is there, but the user may not change it
export async function saveNextFollowUp(supabase, leadId, followUp) {
  const { data: pending } = await supabase
    .from("dc_lead_follow_ups")
    .select("id")
    .eq("lead_id", leadId)
    .eq("status", "pending")
    .order("due_at")
    .order("id")
    .limit(1)
    .throwOnError();

  const columns = toFollowUpColumns(followUp);
  if (!pending.length) {
    await supabase
      .from("dc_lead_follow_ups")
      .insert({ ...columns, lead_id: leadId, status: "pending" })
      .throwOnError();
    return true;
  }

  const { data } = await supabase
    .from("dc_lead_follow_ups")
    .update(columns)
    .eq("id", pending[0].id)
    .select("id")
    .throwOnError();
  return data.length > 0;
}
