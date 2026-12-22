import { cleanText } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { findLeadProblem, toLeadColumns } from "../lib/leadColumns";
import { isOpenStage } from "../lib/leadStages";

// Move the earliest open follow-up of a lead to this day and time, or make one.
// A note that was not sent is undefined, and the saved note stays
async function saveFollowUp(supabase, leadId, { date, time, note }) {
  const { data: pending } = await supabase
    .from("lead_follow_ups")
    .select("id")
    .eq("lead_id", leadId)
    .eq("status", "pending")
    .order("due_at")
    .order("id")
    .limit(1)
    .throwOnError();

  const columns = {
    follow_up_date: date,
    follow_up_time: isFilled(time) ? time.trim() : "",
    note: note === undefined ? undefined : cleanText(note),
  };
  if (!pending.length) {
    await supabase
      .from("lead_follow_ups")
      .insert({ ...columns, lead_id: leadId, status: "pending" })
      .throwOnError();
    return;
  }

  const { data } = await supabase
    .from("lead_follow_ups")
    .update(columns)
    .eq("id", pending[0].id)
    .select("id")
    .throwOnError();
  if (!data.length) throw new Error("The follow-up was not changed.");
}

// Save what belongs to a lead that is already saved, and give the names of what failed.
// This must not fail the whole request: people would save again, and a new lead would be there twice
async function saveRest(supabase, leadId, { stage, follow_up, first_note }) {
  const notSaved = [];
  if (isOpenStage(stage)) {
    try {
      await saveFollowUp(supabase, leadId, follow_up);
    } catch (error) {
      console.error(`Follow-up of a saved lead failed: ${error.message}`);
      notSaved.push("next follow-up");
    }
  }
  if (isFilled(first_note)) {
    try {
      await supabase.from("lead_notes").insert({ lead_id: leadId, body: first_note.trim() }).throwOnError();
    } catch (error) {
      console.error(`First note of a saved lead failed: ${error.message}`);
      notSaved.push("first note");
    }
  }
  return notSaved;
}

// Create a lead, then its next follow-up and its first note. Answers { id, name, not_saved }
export async function createLead(req, res) {
  // A new lead always needs an owner. null makes the check ask for one
  const problem = findLeadProblem({ ...req.body, owner_id: req.body.owner_id ?? null });
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data: lead } = await supabase
    .from("leads")
    .insert(toLeadColumns(req.body))
    .select("id, name")
    .single()
    .throwOnError();
  const not_saved = await saveRest(supabase, lead.id, req.body);
  res.status(201).json({ ...lead, not_saved });
}

// Update a lead, then its next follow-up. Answers { id, name, not_saved }
export async function updateLead(req, res) {
  const problem = findLeadProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from("leads")
    .update(toLeadColumns(req.body))
    .eq("id", req.params.id)
    .select("id, name")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This lead was not found, or you can't change it." });

  const [lead] = data;
  const not_saved = await saveRest(supabase, lead.id, { ...req.body, first_note: undefined });
  res.json({ ...lead, not_saved });
}
