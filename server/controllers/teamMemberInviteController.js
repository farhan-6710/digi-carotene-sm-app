import { isOwnAddress } from "../lib/clientOrigins";
import { sendPortalInvite } from "../lib/emails/sendPortalInvite";
import { getOrganisationId } from "../lib/organisation";
import { isAdmin } from "../lib/signedInUser";

// Email a team member a sign-in link for the portal: { redirect_to }. The email comes from the team member, never from
// the browser
export async function inviteTeamMember(req, res) {
  if (!(await isAdmin(res.locals))) return res.status(403).json({ error: "Only an admin can invite team members." });
  const { redirect_to } = req.body;
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  const { data: member } = await res.locals.supabase
    .from("dc_team_members")
    .select("email")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!member) return res.status(404).json({ error: "Team member not found." });

  await sendPortalInvite(await getOrganisationId(res.locals.supabase), member.email, redirect_to);
  res.json({ success: true });
}
