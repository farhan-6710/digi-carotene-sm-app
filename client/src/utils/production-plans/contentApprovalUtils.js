import { isAdminOrManagerRole } from "@/utils/shared/rbac";

/** Worst status across approvers — rejected > pending > approved. */
export function getOverallApprovalStatus(manager, shootIncharge, client) {
  if (
    manager === "rejected" ||
    shootIncharge === "rejected" ||
    client === "rejected"
  ) {
    return "rejected";
  }
  if (
    manager === "pending" ||
    shootIncharge === "pending" ||
    client === "pending"
  ) {
    return "pending";
  }
  return "approved";
}

export function areAllContentApprovalsApproved(manager, shootIncharge, client) {
  return (
    manager === "approved" &&
    shootIncharge === "approved" &&
    client === "approved"
  );
}

// Content whose shoot is completed, and that has not been moved to the postings calendar yet
export function canMoveContentToPosts(content) {
  return content.shoot_completed && !content.moved_to_post_id;
}

export function formatContentIndex(index) {
  return String(index + 1).padStart(2, "0");
}

export function canEditManagerOrClientApproval(role) {
  return isAdminOrManagerRole(role);
}

/** Admin/manager, or this plan's shoot incharge. */
export function canEditShootInchargeApproval(role, teamMemberId, plan) {
  if (isAdminOrManagerRole(role)) return true;
  if (!plan || !teamMemberId) return false;
  return teamMemberId === plan.shoot_incharge_id;
}

/** Admin/manager, this plan's manager, or this plan's shoot incharge. */
export function canEditShootCompleted(role, teamMemberId, plan) {
  if (isAdminOrManagerRole(role)) return true;
  if (!plan || !teamMemberId) return false;
  return (
    teamMemberId === plan.manager_id ||
    teamMemberId === plan.shoot_incharge_id
  );
}
