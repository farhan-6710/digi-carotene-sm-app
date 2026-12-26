// What a person may do on the page of a plan.
// ownApprovals: the approvals that wait for this person. changeableApprovals: all that they may give or take back.
// isClient: the client of the plan, who reads other words for the same answers.
// changesRejected: rejected contents wait for this person, who writes them. isTeam: reads the words of the team.
// canEditContents: may add, edit, copy and delete contents. canAddPosts: may put a shot content in the calendar.
// canOpenPosts: may open the post that a content became

// Someone of the team. person: from usePlanPerson. The shoot incharge and the manager of the plan may do more in it
export function getTeamPlanAccess({ memberId, isApprover, canEditContents, canAddPosts, canOpenPosts }, plan) {
  const isShootIncharge = Boolean(memberId) && memberId === plan.shoot_incharge_id;
  const isPlanManager = Boolean(memberId) && memberId === plan.manager_id;
  const ownApprovals = [isApprover && "manager_approval", isShootIncharge && "shoot_incharge_approval"].filter(Boolean);

  return {
    isTeam: true,
    ownApprovals,
    changeableApprovals: isApprover
      ? ["manager_approval", "shoot_incharge_approval", "client_approval"]
      : ownApprovals,
    changesRejected: canEditContents && !isApprover,
    canCompleteShoot: isApprover || isPlanManager || isShootIncharge,
    canEditContents,
    canAddPosts,
    canOpenPosts,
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
  canEditContents: false,
  canAddPosts: false,
  canOpenPosts: false,
};

// A guest with a share link, who only looks
export const GUEST_PLAN_ACCESS = {
  isTeam: false,
  ownApprovals: [],
  changeableApprovals: [],
  changesRejected: false,
  canCompleteShoot: false,
  canEditContents: false,
  canAddPosts: false,
  canOpenPosts: false,
};
