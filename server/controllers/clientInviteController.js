import { isOwnAddress } from "../lib/clientOrigins";
import { getOrganisationId } from "../lib/organisation";
import { can } from "../lib/permissions";
import { sendClientInvite } from "../lib/emails/sendClientInvite";
import { getTeamMember } from "../lib/signedInUser";

// Email a client a sign-in link for the portal: { redirect_to }. The email comes from the client, never from the browser
export async function inviteClient(req, res) {
  const { redirect_to } = req.body;
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  const { data: client } = await res.locals.supabase
    .from("dc_clients")
    .select("email, is_active, created_by")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!client) return res.status(404).json({ error: "Client not found." });

  // Only who may change this client
  const member = await getTeamMember(res.locals);
  if (!can(member, "clients.update", client)) {
    return res.status(403).json({ error: "You don't have permission to do that." });
  }
  if (!client.is_active) return res.status(409).json({ error: "This client is inactive. Make it active first." });
  if (!client.email) return res.status(409).json({ error: "Add a portal email to this client first." });

  await sendClientInvite(await getOrganisationId(res.locals.supabase), client.email, redirect_to);
  res.json({ success: true });
}
