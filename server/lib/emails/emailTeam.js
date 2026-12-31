import { buildAlertEmailHtml } from "./alertEmailHtml";
import { cleanEmail } from "../cleanText";
import { CLIENT_ORIGINS } from "../clientOrigins";
import { getOrganisationId, getOrganisationName } from "../organisation";
import { can } from "../permissions";
import { sendEmail } from "./sendEmail";

// Run a function that sends email alerts, without making the person who saved something wait for it. An alert that
// fails is logged and never stops what they saved. Without the key of the email service there are no alerts
export function sendInBackground(sendAlerts) {
  if (!process.env.RESEND_API_KEY) return;
  if (!process.env.EMAIL_FROM) return console.error("An email alert was not sent: EMAIL_FROM is missing");
  sendAlerts().catch((error) => console.error(`An email alert failed: ${error.message}`));
}

// Who did it: { teamMemberId, name }. The name is that of the team member or the client who is signed in
export async function getActor({ supabase, userId }) {
  const { data } = await supabase
    .from("dc_profiles")
    .select("team_member:dc_team_members ( id, member_name ), client:dc_clients ( client_name )")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  const name = data?.team_member?.member_name ?? data?.client?.client_name ?? "Someone";
  return { teamMemberId: data?.team_member?.id ?? null, name };
}

// The addresses of these team members, once each, without the person who did it and without those whose role may not
// open it. A client can't read the roles, so after something a client did only the first two rules count
async function getEmails(supabase, memberIds, permission, actor) {
  const { data } = await supabase
    .from("dc_team_members")
    .select("id, email, role:dc_roles ( is_admin, permissions )")
    .in("id", memberIds)
    .throwOnError();
  const members = data.filter(({ id, role }) => {
    const member = { id, is_admin: role?.is_admin, permissions: role?.permissions };
    return id !== actor.teamMemberId && (!actor.teamMemberId || can(member, permission));
  });
  return [...new Set(members.map((member) => cleanEmail(member.email)).filter(Boolean))];
}

// Send one alert, to one address: the sentence is the subject and the text, and the button opens the path.
// organisation: { id, name }. portal: the one that it opens
export const sendAlertEmail = (to, sentence, path, organisation, portal = "team portal") =>
  sendEmail({
    organisationId: organisation.id,
    to,
    subject: sentence,
    html: buildAlertEmailHtml(sentence, CLIENT_ORIGINS[0] + path, organisation.name, portal),
  });

// Email these team members what the signed-in person did: "Asha" and `words`, such as "gave you a new lead".
// permission: what a role needs to open it, such as "leads.read". Call it inside sendInBackground
export async function emailTeam({ locals, memberIds, permission, words, path }) {
  const ids = [...new Set(memberIds)].filter(Boolean);
  if (!ids.length) return;
  const actor = await getActor(locals);
  const emails = await getEmails(locals.supabase, ids, permission, actor);
  if (!emails.length) return;
  const organisation = {
    id: await getOrganisationId(locals.supabase),
    name: await getOrganisationName(locals.supabase),
  };

  // One email each, so nobody sees the others. One after another, because Resend takes only a few at once
  for (const to of emails) {
    try {
      await sendAlertEmail(to, `${actor.name} ${words}`, path, organisation);
    } catch (error) {
      if (error.isNoConnection || error.isLimitReached) return; // it is logged already
    }
  }
}
