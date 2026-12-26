import { findClientProblem, toClientColumns } from "../lib/clientColumns";
import { findEmailProblem } from "../lib/findEmailProblem";
import { linkLogin } from "../lib/linkLogin";

const COLUMNS = `id, client_name, email, primary_contact_name, mobile_number, secondary_contact_name,
  secondary_mobile_number, website_name, is_active, account_owner_id, source_lead_id, services, retainer_monthly,
  contract_start, renewal_date, lifecycle, created_by, created_at, updated_at,
  account_owner:dc_team_members!account_owner_id ( id, member_name ), source_lead:dc_leads!source_lead_id ( id, name )`;

const HISTORY_COLUMNS = `id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at,
  actor:dc_team_members!actor_id ( id, member_name )`;
const HISTORY_LIMIT = 500;

// Say what is wrong when saving failed. Only the email must be unique
function answerSaveError(error, res) {
  if (error.code !== "23505") throw error;
  res.status(409).json({ error: "A client with this portal email already exists." });
}

// Get all clients the user may see
export async function getClients(_req, res) {
  const { data } = await res.locals.supabase.from("dc_clients").select(COLUMNS).order("client_name").throwOnError();
  res.json(data);
}

// Get one client
export async function getClient(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_clients")
    .select(COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "Client not found." });
  res.json(data);
}

// Get who changed what on a client, newest first
export async function getClientHistory(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_audit_log")
    .select(HISTORY_COLUMNS)
    .eq("entity_type", "client")
    .eq("entity_id", req.params.id)
    .order("created_at", { ascending: false })
    .limit(HISTORY_LIMIT)
    .throwOnError();
  res.json(data);
}

// Create a client, and link the login with the same email
export async function createClient(req, res) {
  const problem = findClientProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toClientColumns(req.body);
  const emailProblem = await findEmailProblem(supabase, columns.email, "team_members");
  if (emailProblem) return res.status(409).json({ error: emailProblem });

  const { data, error } = await supabase.from("dc_clients").insert(columns).select(COLUMNS).single();
  if (error) return answerSaveError(error, res);

  await linkLogin(supabase, data.email);
  res.status(201).json(data);
}

// Update a client, and link the login with the same email
export async function updateClient(req, res) {
  const problem = findClientProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const columns = toClientColumns(req.body);
  const emailProblem = await findEmailProblem(supabase, columns.email, "team_members");
  if (emailProblem) return res.status(409).json({ error: emailProblem });

  const { data, error } = await supabase
    .from("dc_clients")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .maybeSingle();
  if (error) return answerSaveError(error, res);
  if (!data) return res.status(404).json({ error: "Client not found." });

  await linkLogin(supabase, data.email);
  res.json(data);
}

// Delete a client
export async function deleteClient(req, res) {
  const { data, error } = await res.locals.supabase.from("dc_clients").delete().eq("id", req.params.id).select("id");
  if (error?.code === "23503") {
    return res.status(409).json({
      error: "This client still has projects, production plans or shoot bookings. Remove those first, then try again.",
    });
  }
  if (error) throw error;
  if (!data.length) return res.status(404).json({ error: "Client not found." });
  res.json({ success: true });
}
