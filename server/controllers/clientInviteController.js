import { isOwnAddress } from "../lib/clientOrigins";
import { sendInvite } from "../lib/sendInvite";
import { getTeamMember, isAdminOrManager } from "../lib/signedInUser";

// Email a client a sign-in link for the portal: { redirect_to }. The email comes from the client, never from the browser
export async function inviteClient(req, res) {
  const { redirect_to } = req.body;
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  // Only who may change clients
  const member = await getTeamMember(res.locals);
  if (!isAdminOrManager(member)) return res.status(403).json({ error: "You don't have permission to do that." });

  const { data: client } = await res.locals.supabase
    .from("dc_clients")
    .select("email, is_active")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!client) return res.status(404).json({ error: "Client not found." });
  if (!client.is_active) return res.status(409).json({ error: "This client is inactive. Make it active first." });
  if (!client.email) return res.status(409).json({ error: "Add a portal email to this client first." });

  await sendInvite(client.email, redirect_to);
  res.json({ success: true });
}
