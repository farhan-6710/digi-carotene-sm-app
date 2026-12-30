import { findFollowUpProblem } from "../lib/leads/leadColumns";
import { saveNextFollowUp, toFollowUpColumns } from "../lib/leads/saveNextFollowUp";

const NOT_FOUND = { error: "This follow-up was not found, or you can't change it." };

// Set the next follow-up of a lead: { date, time, note }
export async function updateNextFollowUp(req, res) {
  const problem = findFollowUpProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const isSaved = await saveNextFollowUp(res.locals.supabase, req.params.id, req.body);
  if (!isSaved) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Move one follow-up to another day and time: { date, time, note }
export async function rescheduleFollowUp(req, res) {
  const problem = findFollowUpProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from("dc_lead_follow_ups")
    .update(toFollowUpColumns(req.body))
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
