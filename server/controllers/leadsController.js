import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { getAllRows } from "../lib/getAllRows";
import { isFilled } from "../lib/isFilled";
import { findDealProblem } from "../lib/leads/leadColumns";
import { emailNewOwner, getLeadBefore } from "../lib/emails/leadEmails";
import { isLostStage, LEAD_STAGES } from "../lib/leads/leadStages";
import { getTeamMemberId } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

// What the list, the board and the edit form show. The database gives only the star of the person who asks
const COLUMNS = `id, name, company, email, phone, phone_e164, website, industry, city, source, campaign, tags,
  stage, stage_changed_at, owner_id, next_follow_up_at, last_activity_at, lost_reason, lost_note,
  service_interest, expected_value_monthly, deal_type, converted_client_id, created_at, deleted_at,
  owner:dc_team_members!owner_id ( id, member_name ), stars:dc_lead_stars ( lead_id )`;

const NOT_FOUND = { error: "This lead was not found, or you can't change it." };

// Get every lead the user may see, newest first. ?deleted=1 gives the deleted ones, which only those who may delete leads see
export async function getLeads(req, res) {
  const query = res.locals.supabase
    .from("dc_leads")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .order("id");
  if (req.query.deleted === "1") query.not("deleted_at", "is", null);
  else query.is("deleted_at", null);
  res.json(await getAllRows(query));
}

// Move a lead to another stage, with what that stage needs: a lost reason or a deal value. Answers the lead.
// The database refuses a stage that needs a value when the lead has none
export async function updateLeadStage(req, res) {
  const { stage, lost_reason, lost_note, expected_value_monthly, deal_type } = req.body;
  if (!LEAD_STAGES.includes(stage)) return res.status(400).json({ error: "Pick a stage from the list." });
  if (isLostStage(stage) && !isFilled(lost_reason)) return res.status(400).json({ error: "Lost reason is required." });
  const problem = findDealProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const columns = { stage };
  if (isLostStage(stage)) {
    columns.lost_reason = lost_reason.trim();
    columns.lost_note = cleanText(lost_note);
  }
  if (expected_value_monthly != null) {
    columns.expected_value_monthly = expected_value_monthly;
    columns.deal_type = deal_type;
  }

  const { data } = await res.locals.supabase
    .from("dc_leads")
    .update(columns)
    .eq("id", req.params.id)
    .select(COLUMNS)
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json(data[0]);
}

// Give a lead another owner. The database lets only those who may assign leads do this
export async function updateLeadOwner(req, res) {
  const { owner_id } = req.body;
  if (!isId(owner_id)) return res.status(400).json({ error: "Pick an owner from the list." });

  const { supabase } = res.locals;
  const before = await getLeadBefore(supabase, req.params.id);
  const { data } = await supabase
    .from("dc_leads")
    .update({ owner_id })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "notifications-changed");
  if (before && before.owner_id !== owner_id) emailNewOwner(res.locals, owner_id, before);
  res.json({ success: true });
}

// Give a lead a star, or take it away: { is_starred }. Everyone stars leads only for themselves
export async function updateLeadStar(req, res) {
  const { is_starred } = req.body;
  if (typeof is_starred !== "boolean") return res.status(400).json({ error: "Say if the lead has a star." });

  const { supabase } = res.locals;
  const [teamMemberId, { data: lead }] = await Promise.all([
    getTeamMemberId(res.locals),
    supabase.from("dc_leads").select("id").eq("id", req.params.id).maybeSingle().throwOnError(),
  ]);
  if (!teamMemberId || !lead) return res.status(404).json({ error: "Lead not found." });

  const star = { lead_id: lead.id, team_member_id: teamMemberId };
  const stars = supabase.from("dc_lead_stars");
  // ignoreDuplicates: a second click on a star that is there already is fine
  if (is_starred) await stars.upsert(star, { ignoreDuplicates: true }).throwOnError();
  else await stars.delete().match(star).throwOnError();
  res.json({ success: true });
}
