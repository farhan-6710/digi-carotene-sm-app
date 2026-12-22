import { isId } from "../lib/checkId";
import { findClientProblem, toClientColumns } from "../lib/clientColumns";
import { isOwnAddress } from "../lib/clientOrigins";
import { isFilled } from "../lib/isFilled";
import { isEmail } from "../lib/leadContact";
import { callAuth } from "../lib/supabaseAuth";

const PROJECT_TYPES = ["social", "ads", "website"];
const MATCH_LIMIT = 5;

// Get the clients that look like this lead: the same phone or email first, then the same name
export async function getMatchingClients(req, res) {
  const { supabase } = res.locals;
  const { data: lead } = await supabase
    .from("leads")
    .select("name, company, email, phone_e164")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!lead) return res.status(404).json({ error: "Lead not found." });

  // Upper and lower case count as the same. %, _ and \ mean something in a search, so make them ordinary characters
  const name = (lead.company || lead.name).trim().replace(/[\\%_]/g, "\\$&");
  const [{ data: sameContact }, { data: sameName }] = await Promise.all([
    supabase
      .rpc("crm_find_duplicates", {
        p_phone_e164: lead.phone_e164,
        p_email: lead.email,
        p_exclude_lead_id: req.params.id,
      })
      .throwOnError(),
    supabase.from("clients").select("id, client_name").ilike("client_name", name).limit(MATCH_LIMIT).throwOnError(),
  ]);

  const matches = sameContact
    .filter((row) => row.kind === "client")
    .map((row) => ({ id: row.id, client_name: row.name }));
  const isNew = (client) => !matches.some((match) => match.id === client.id);
  res.json([...matches, ...sameName.filter(isNew)]);
}

// Why this lead can't become a client, or null when it can
function findProblem({ existing_client_id, client, project, invite, redirect_to }) {
  if (existing_client_id != null && !isId(existing_client_id)) return "Pick a client from the list.";
  const clientProblem = findClientProblem(client ?? {});
  if (clientProblem) return clientProblem;
  if (project && !PROJECT_TYPES.includes(project.type)) return "Pick a project type from the list.";
  if (project && !isId(project.manager_id)) return "Pick a project manager for the first project.";
  if (invite && !isFilled(client.email)) return "An email is required to invite the client.";
  if (invite && !isEmail(client.email)) return "Enter a valid email address.";
  if (invite && !isOwnAddress(redirect_to)) return "This return address is not allowed.";
  return null;
}

// Email the client a sign-in link for the portal. The account is made on the first sign-in, and the database links it
// to the client with the same email. No code challenge: the link opens on their own device
const sendInvite = (email, redirect_to) =>
  callAuth(`/otp?${new URLSearchParams({ redirect_to })}`, { data: { email, create_user: true } });

// Turn a won lead into a client, or link it to a client that exists: { existing_client_id, client, project, invite,
// redirect_to }. One database function does it all and checks who may do it. Then the invite goes out.
// Answers { client_id, invite_failed }: the client stays when only the invite failed
export async function convertLead(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { existing_client_id, project, invite, redirect_to } = req.body;
  const client = toClientColumns(req.body.client);
  const { data: client_id, error } = await res.locals.supabase.rpc("convert_lead_to_client", {
    p_lead_id: req.params.id,
    p_client: client,
    p_project: project
      ? { type: project.type, manager_id: project.manager_id, project_name: client.client_name }
      : null,
    p_existing_client_id: existing_client_id ?? null,
  });
  if (error?.code === "23505") {
    return res.status(409).json({ error: "A client with this portal email already exists." });
  }
  if (error) throw error;

  let invite_failed = false;
  if (invite) {
    try {
      await sendInvite(client.email, redirect_to);
    } catch (inviteError) {
      console.error(`The invite of a converted lead failed: ${inviteError.message}`);
      invite_failed = true;
    }
  }
  res.status(201).json({ client_id, invite_failed });
}
