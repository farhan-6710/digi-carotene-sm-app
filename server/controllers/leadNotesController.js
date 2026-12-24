import { isFilled } from "../lib/isFilled";

const EMPTY_NOTE = { error: "Note cannot be empty." };

// Add a note to a lead. The database adds the author
export async function createLeadNote(req, res) {
  const { body } = req.body;
  if (!isFilled(body)) return res.status(400).json(EMPTY_NOTE);

  await res.locals.supabase.from("dc_lead_notes").insert({ lead_id: req.params.id, body: body.trim() }).throwOnError();
  res.status(201).json({ success: true });
}

// Change a note
export async function updateLeadNote(req, res) {
  const { body } = req.body;
  if (!isFilled(body)) return res.status(400).json(EMPTY_NOTE);

  const { data } = await res.locals.supabase
    .from("dc_lead_notes")
    .update({ body: body.trim() })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Only the author or an admin can edit this note." });
  res.json({ success: true });
}

// Delete a note
export async function deleteLeadNote(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_lead_notes")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Only the author or an admin can delete this note." });
  res.json({ success: true });
}
