import { emailTeam, sendInBackground } from "./emailTeam";

const LEADS_PATH = "/team-portal/leads";
const WAIT = 10 * 60 * 1000; // 10 minutes

// When someone last sent an owner an email about new leads. In memory, because there is one server
const lastEmails = new Map();

// True when this email may go out, and then remember it. The same person giving leads to the same owner sends one email
// per 10 minutes, because a long import comes in parts and people hand over leads one by one
function isFirstEmail(userId, ownerId) {
  const now = Date.now();
  for (const [key, time] of lastEmails) {
    if (now - time >= WAIT) lastEmails.delete(key);
  }
  const key = `${userId} ${ownerId}`;
  if (lastEmails.has(key)) return false;
  lastEmails.set(key, now);
  return true;
}

// Email people that they are the owner of new leads now. Without a path the email opens the list
export function emailNewOwners(locals, ownerIds, words, path = LEADS_PATH) {
  sendInBackground(async () => {
    const memberIds = [...new Set(ownerIds)].filter((ownerId) => isFirstEmail(locals.userId, ownerId));
    await emailTeam({ locals, memberIds, permission: "leads.read", words, path });
  });
}

// Email someone that they are the owner of this lead now
export const emailNewOwner = (locals, ownerId, { id, name }) =>
  emailNewOwners(locals, [ownerId], `gave you the lead "${name}"`, `${LEADS_PATH}/${id}`);

// Get a lead before it changes, to see later if its owner is new: { id, name, owner_id }. Null for a deleted lead, and
// when there are no emails. An error is only logged, because the change itself can still be saved
export async function getLeadBefore(supabase, leadId) {
  if (!process.env.RESEND_API_KEY) return null;
  const { data, error } = await supabase
    .from("dc_leads")
    .select("id, name, owner_id")
    .eq("id", leadId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) console.error(`The owner of a lead could not be read: ${error.message}`);
  return data;
}
