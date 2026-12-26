import { can, isAdminOrManagerRole } from "@/utils/shared/rbac";

// What a person may do on the page of a plan.
// ownApprovals: the approvals that wait for this person. changeableApprovals: all that they may give or take back.
// isClient: the client of the plan, who reads other words for the same answers.
// changesRejected: rejected contents wait for this person, who writes them. isTeam: may edit, copy and delete contents.
// canAddPosts: may put a shot content in the calendar

// Someone of the team. Whoever may open the plan may edit its contents
export function getTeamPlanAccess({ role, memberId }, plan) {
  const isApprover = isAdminOrManagerRole(role);
  const isShootIncharge = Boolean(memberId) && memberId === plan.shoot_incharge_id;
  const isPlanManager = Boolean(memberId) && memberId === plan.manager_id;
  const ownApprovals = [isApprover && "manager_approval", isShootIncharge && "shoot_incharge_approval"].filter(Boolean);

  return {
    isTeam: true,
    ownApprovals,
    changeableApprovals: isApprover
      ? ["manager_approval", "shoot_incharge_approval", "client_approval"]
      : ownApprovals,
    changesRejected: !isApprover,
    canCompleteShoot: isApprover || isPlanManager || isShootIncharge,
    canAddPosts: can(role, "posts.create"),
  };
}

// The client of the plan, who gives only the client approval
export const CLIENT_PLAN_ACCESS = {
  isTeam: false,
  isClient: true,
  ownApprovals: ["client_approval"],
  changeableApprovals: ["client_approval"],
  changesRejected: false,
  canCompleteShoot: false,
  canAddPosts: false,
};

// A guest with a share link, who only looks
export const GUEST_PLAN_ACCESS = {
  isTeam: false,
  ownApprovals: [],
  changeableApprovals: [],
  changesRejected: false,
  canCompleteShoot: false,
  canAddPosts: false,
};
