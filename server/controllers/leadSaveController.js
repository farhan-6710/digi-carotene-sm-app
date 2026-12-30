import { isFilled } from "../lib/isFilled";
import { findLeadProblem, toLeadColumns } from "../lib/leads/leadColumns";
import { emailNewOwner, getLeadBefore } from "../lib/emails/leadEmails";
import { isOpenStage } from "../lib/leads/leadStages";
import { saveNextFollowUp } from "../lib/leads/saveNextFollowUp";
import { tellOrganisation } from "../lib/tellOrganisation";

// Save what belongs to a lead that is already saved, and give the names of what failed.
// This must not fail the whole request: people would save again, and a new lead would be there twice
async function saveRest(supabase, leadId, { stage, follow_up, first_note }) {
  const notSaved = [];
  if (isOpenStage(stage)) {
    try {
      const isSaved = await saveNextFollowUp(supabase, leadId, follow_up);
      if (!isSaved) notSaved.push("next follow-up");
    } catch (error) {
      console.error(`Follow-up of a saved lead failed: ${error.message}`);
      notSaved.push("next follow-up");
    }
  }
  if (isFilled(first_note)) {
    try {
      await supabase.from("dc_lead_notes").insert({ lead_id: leadId, body: first_note.trim() }).throwOnError();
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
    .from("dc_leads")
    .insert(toLeadColumns(req.body))
    .select("id, name")
    .single()
    .throwOnError();
  tellOrganisation(res.locals, "notifications-changed");
  emailNewOwner(res.locals, req.body.owner_id, lead);
  const not_saved = await saveRest(supabase, lead.id, req.body);
  res.status(201).json({ ...lead, not_saved });
}

// Update a lead, then its next follow-up. Answers { id, name, not_saved }
export async function updateLead(req, res) {
  const problem = findLeadProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { owner_id } = req.body; // the form sends it only when it changed
  const before = owner_id ? await getLeadBefore(supabase, req.params.id) : null;
  const { data } = await supabase
    .from("dc_leads")
    .update(toLeadColumns(req.body))
    .eq("id", req.params.id)
    .select("id, name")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This lead was not found, or you can't change it." });

  const [lead] = data;
  tellOrganisation(res.locals, "notifications-changed");
  if (before && before.owner_id !== owner_id) emailNewOwner(res.locals, owner_id, lead);
  const not_saved = await saveRest(supabase, lead.id, { ...req.body, first_note: undefined });
  res.json({ ...lead, not_saved });
}
