import { APPROVALS } from "@/constants/production-plans/approvals";
import { getOwnWaitingApprovals, isAllApproved, isOpenContent, isRejected, isShotContent } from "@/utils/production-plans/planContentStatus";
import { countWaiting } from "@/utils/production-plans/productionPlanProgress";

const contentsText = (count) => (count === 1 ? "1 content" : `${count} contents`);

// Who still has to approve: "Approvals missing: shoot incharge 2, client 3."
function getMissingText(contents) {
  const counts = countWaiting(contents);
  const missing = APPROVALS.filter(({ id }) => counts[id] > 0).map(({ id, label }) => `${label.toLowerCase()} ${counts[id]}`);
  return missing.length ? `Approvals missing: ${missing.join(", ")}.` : "";
}

// What a client reads when nothing waits for them
function getClientText(contents) {
  const counts = countWaiting(contents);
  if (counts.changes) return `You asked for a change in ${contentsText(counts.changes)}. We are working on it.`;
  if (counts.team) return `You have approved everything. We still check ${contentsText(counts.team)}.`;
  if (counts.ready) return "Everything is approved and ready to shoot.";
  return "Everything is shot. Nothing waits for you here.";
}

// What the team or a guest reads when nothing waits for them
function getTeamText(contents, access) {
  const open = contents.filter(isOpenContent);
  const rejected = open.filter(isRejected).length;
  if (rejected) {
    const verb = rejected === 1 ? "is rejected and has" : "are rejected and have";
    return `${contentsText(rejected)} ${verb} to be changed. ${getMissingText(contents)}`.trim();
  }
  if (!open.every(isAllApproved)) return getMissingText(contents);
  if (open.length) {
    return access.canCompleteShoot
      ? "Everything is approved. After the shoot, mark each content as completed and pick when it is posted."
      : "Everything is approved and ready to shoot.";
  }
  if (contents.some(isShotContent)) return "Everything is shot. Next, pick when the contents are posted.";
  return "Everything is shot and in Posts. Nothing is left to do here.";
}

// What has to happen next with a plan: { text, action, contents }.
// action: "add", "approve" or "change", only when the person looking has to act. contents: those to approve or change
export function getPlanNextStep(contents, access) {
  if (!contents.length) {
    if (access.canEditContents) return { text: "No contents yet. Add what you want to shoot.", action: "add" };
    return { text: access.isTeam ? "No contents yet." : "No contents yet. We add them before the shoot." };
  }

  const toApprove = contents.filter((content) => getOwnWaitingApprovals(content, access).length > 0);
  if (toApprove.length) {
    const wait = toApprove.length === 1 ? "waits" : "wait";
    return { text: `${contentsText(toApprove.length)} ${wait} for your approval.`, action: "approve", contents: toApprove };
  }

  const toChange = access.changesRejected ? contents.filter((content) => isOpenContent(content) && isRejected(content)) : [];
  if (toChange.length) {
    const text = `${contentsText(toChange.length)} ${toChange.length === 1 ? "was" : "were"} rejected. Edit, then ask for the approval again.`;
    return { text, action: "change", contents: toChange };
  }

  return { text: access.isClient ? getClientText(contents) : getTeamText(contents, access) };
}
