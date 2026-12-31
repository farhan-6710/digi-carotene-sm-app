import { cleanEmail } from "../cleanText";
import { getOrganisationId, getOrganisationName } from "../organisation";
import { getActor, sendAlertEmail } from "./emailTeam";

const WAIT = 10 * 60 * 1000; // 10 minutes

// When the client was last emailed about a plan. In memory, because there is one server
const lastEmails = new Map();

// True when this email may go out, and then remember it. The team adds contents one by one, and that is one email
function isFirstEmail(planId) {
  const now = Date.now();
  for (const [key, time] of lastEmails) {
    if (now - time >= WAIT) lastEmails.delete(key);
  }
  if (lastEmails.has(planId)) return false;
  lastEmails.set(planId, now);
  return true;
}

const waitsForClient = (content) =>
  content.client_approval === "pending" && !content.shoot_completed && !content.moved_to_post_id;

// Content of a plan waits for the client now, and did not before: email the client. before: null for new content.
// The same rule as the notification in the app (dc_notify_client_approval in the database)
export async function emailClientApproval(locals, before, after) {
  if (before?.client_approval === "pending" || !waitsForClient(after)) return;
  const actor = await getActor(locals);
  if (!actor.teamMemberId) return;

  const { supabase } = locals;
  const planId = after.production_plan_id;
  const { data: plan } = await supabase
    .from("dc_production_plans")
    .select("plan_name, client:dc_clients ( email, is_active )")
    .eq("id", planId)
    .single()
    .throwOnError();
  const to = plan.client?.is_active ? cleanEmail(plan.client.email) : null;
  if (!to || !isFirstEmail(planId)) return;

  const organisation = { id: await getOrganisationId(supabase), name: await getOrganisationName(supabase) };
  const sentence = `${actor.name} asks you to approve content in the plan "${plan.plan_name}"`;
  await sendAlertEmail(to, sentence, `/client-portal/plans/${planId}`, organisation, "client portal");
}
