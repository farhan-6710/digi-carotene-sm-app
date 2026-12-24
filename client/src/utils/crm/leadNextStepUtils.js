import { isPastDue } from "@/utils/crm/leadListFormatUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";

// An open lead whose next follow-up is past due
export function isLeadLate(lead) {
  return isOpenStage(lead.stage) && isPastDue(lead.next_follow_up_at);
}

// My own open lead that I have to act on: it is new, late or has no next step
export function isLeadWaitingForMe(lead, meId) {
  if (!meId || lead.owner_id !== meId || !isOpenStage(lead.stage)) return false;
  return lead.stage === "new" || !lead.next_follow_up_at || isLeadLate(lead);
}

// What stands in the next step of a won, lost or junk lead. label: gives the words of a picklist key
export function getClosedLeadText(lead, label) {
  if (lead.stage === "won") return "This lead is won. Make it a client to start the work.";
  const reason = label("lost_reason", lead.lost_reason);
  return reason ? `This lead is closed: ${reason}.` : "This lead is closed.";
}
