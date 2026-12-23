import { FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { dayText, lateText } from "@/utils/today/dayText";
import { isPostLate } from "@/utils/today/isPostLate";
import { getWaitingPlans } from "@/utils/today/waitingPlans";
import { getWaitingTasks } from "@/utils/today/waitingTasks";

const toPostRow = (post, now) => ({
  id: post.id,
  kind: "post",
  title: post.post_title?.trim() || "Post without a title",
  detail: [post.project_name, post.client_name].filter(Boolean).join(" · "),
  since: lateText(post.to_be_posted_date, post.to_be_posted_time, now),
  isLate: true,
  to: buildPostDetailPath(post.id),
  post,
});

// One row for all late follow-ups. Follow-ups itself is the list to work on
function toFollowUpRows(followUps, now) {
  if (!followUps.length) return [];
  const names = [...new Set(followUps.map((followUp) => followUp.lead?.name).filter(Boolean))];
  const more = names.length > 2 ? ` and ${names.length - 2} more` : "";
  return [
    {
      id: "follow-ups",
      kind: "followUps",
      title: followUps.length === 1 ? "1 late follow-up" : `${followUps.length} late follow-ups`,
      detail: names.slice(0, 2).join(", ") + more,
      since: `Oldest from ${dayText(serializeUrlDate(new Date(followUps[0].due_at)), now)}`,
      isLate: true,
      to: FOLLOW_UPS_PATH,
      action: "Open follow-ups",
    },
  ];
}

// The rows of "What needs you", the most urgent first: what others wait for, then what is late, then the rest.
// person: { memberId, isApprover, canUpdatePosts }. A list that did not load is empty
export function buildNeedsYou({ approvals = [], tasks = [], posts = [], plans = [], followUps = [] }, person, now = new Date()) {
  const waitingTasks = getWaitingTasks(tasks, person.memberId, now);
  const waitingPlans = getWaitingPlans(plans, person, now);

  // Admins and managers suggest the changes, the others make them
  const changes = person.isApprover ? [] : posts.filter((post) => post.status === "changes_suggested");
  const late = person.canUpdatePosts ? posts.filter((post) => isPostLate(post, now) && !changes.includes(post)) : [];

  return [
    ...approvals.map((request) => ({ id: request.id, kind: "approval", request })),
    ...waitingPlans.soon,
    ...waitingTasks.reviews,
    ...waitingTasks.late,
    ...toFollowUpRows(followUps, now),
    ...changes.map((post) => ({
      ...toPostRow(post, now),
      kind: "changes",
      title: `Make changes: ${toPostRow(post, now).title}`,
      since: `Planned for ${dayText(post.to_be_posted_date, now)}`,
      isLate: isPostLate(post, now),
      post: null,
      action: "Open post",
    })),
    ...waitingPlans.rejected,
    ...waitingPlans.later,
    ...late.map((post) => toPostRow(post, now)),
    ...waitingTasks.followed,
  ];
}
