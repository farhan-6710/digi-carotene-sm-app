import { isId, isIdList } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { findDealProblem } from "../lib/leads/leadColumns";
import { emailNewOwners } from "../lib/emails/leadEmails";
import { isLostStage, LEAD_STAGES } from "../lib/leads/leadStages";
import { tellOrganisation } from "../lib/tellOrganisation";

const ACTIONS = ["stage", "owner", "tag", "delete", "restore"];

// The ids of an update go into its address, so they go in groups
const GROUP_SIZE = 200;

// Why this can't be done, or null when it can
function findProblem(body) {
  const { ids, action, value, lost_reason } = body;
  if (!isIdList(ids) || !ids.length) return "Select at least one lead.";
  if (!ACTIONS.includes(action)) return "Pick an action from the list.";
  if (action === "stage" && !LEAD_STAGES.includes(value)) return "Pick a stage from the list.";
  if (action === "stage" && isLostStage(value) && !isFilled(lost_reason)) return "Lost reason is required.";
  if (action === "owner" && !isId(value)) return "Pick an owner from the list.";
  if (action === "tag" && !isFilled(value)) return "Type a tag first.";
  return findDealProblem(body);
}

// Give the leads that have no deal value this one
async function fillMissingValues(supabase, ids, { expected_value_monthly, deal_type }) {
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    await supabase
      .from("dc_leads")
      .update({ expected_value_monthly, deal_type })
      .in("id", ids.slice(from, from + GROUP_SIZE))
      .is("expected_value_monthly", null)
      .is("deleted_at", null)
      .throwOnError();
  }
}

// Do one thing with many leads: { ids, action, value }. Answers how many leads changed.
// The database does it in one go, skips what is not allowed and writes the audit log
export async function updateLeadsInBulk(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { action, value, lost_reason, expected_value_monthly } = req.body;
  const { supabase } = res.locals;
  const ids = [...new Set(req.body.ids)];

  // A stage that needs a deal value skips the leads without one, so fill those first
  if (action === "stage" && expected_value_monthly != null) await fillMissingValues(supabase, ids, req.body);

  const { data } = await supabase
    .rpc("dc_crm_bulk_update_leads", {
      p_ids: ids,
      p_action: action,
      p_value: value ?? null,
      p_lost_reason: lost_reason ?? null,
    })
    .throwOnError();
  if (action === "owner") {
    tellOrganisation(res.locals, "notifications-changed");
    if (data > 0) emailNewOwners(res.locals, [value], `gave you ${data} ${data === 1 ? "lead" : "leads"}`);
  }
  res.json({ changed: data });
}
