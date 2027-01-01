import { NEEDS_YOU_AREAS } from "@/constants/dashboard/dashboard";
import { buildLeadDetailPath, FOLLOW_UPS_PATH } from "@/constants/routes/crmRoutes";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { buildPostDetailPath, CHANGES_POSTS_PATH, LATE_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { toIsoDay } from "@/utils/shared/isoDay";
import { dayText } from "@/utils/shared/dayText";
import { overdueText } from "@/utils/dashboard/overdueText";
import { groupRows } from "@/utils/dashboard/groupRows";
import { isPostLate } from "@/utils/posts/isPostLate";
import { getPostTitle } from "@/utils/posts/postText";
import { getWaitingPlanRows } from "@/utils/dashboard/waitingPlans";
import { getWaitingTaskRows } from "@/utils/dashboard/waitingTasks";

// The rows with the area they belong to, for the switch
const inArea = (area, rows) => rows.map((row) => ({ ...row, area }));

const toApprovalRow = (request) => ({
  id: request.id,
  kind: "approval",
  request,
  name: request.client_name ?? request.project_name,
  day: request.post_payload?.toBePostedOn?.date,
});

const toLatePostRow = (post, now) => ({
  id: post.id,
  kind: "post",
  title: getPostTitle(post),
  detail: [post.project_name, post.client_name].filter(Boolean).join(" · "),
  since: overdueText(post.to_be_posted_date, post.to_be_posted_time, now),
  isLate: true,
  to: buildPostDetailPath(post.id),
  post,
  name: post.client_name ?? post.project_name,
  day: post.to_be_posted_date,
});

const toChangesRow = (post, now) => ({
  ...toLatePostRow(post, now),
  kind: "changes",
  title: `Make changes: ${getPostTitle(post)}`,
  since: `Planned for ${dayText(post.to_be_posted_date, now)}`,
  isLate: isPostLate(post, now),
  post: null,
  action: "Open post",
});

function toFollowUpRow(followUp, now) {
  const day = toIsoDay(new Date(followUp.due_at));
  return {
    id: followUp.id,
    kind: "followUp",
    title: `Follow up with ${followUp.lead?.name ?? "a lead"}`,
    detail: followUp.note,
    since: overdueText(day, followUp.follow_up_time, now),
    isLate: true,
    to: buildLeadDetailPath(followUp.lead_id),
    action: "Open lead",
    name: followUp.lead?.name,
    day,
  };
}

// The late posts and those with changes to make. Who approves posts suggests the changes, the others make them
function getPostRows(posts, person, now) {
  const changes = person.canApprovePosts ? [] : posts.filter((post) => post.status === "changes_suggested");
  const late = posts.filter((post) => person.canUpdatePost(post) && isPostLate(post, now));

  const lateGroup = { id: "late-posts", kind: "post", title: "overdue posts", to: LATE_POSTS_PATH, action: "Open overdue posts", isLate: true };
  const lateRows = groupRows(late.map((post) => toLatePostRow(post, now)), lateGroup, now);
  const changesGroup = { id: "changes", kind: "changes", title: "posts with changes to make", to: CHANGES_POSTS_PATH, action: "Open these posts" };
  return {
    changes: groupRows(changes.map((post) => toChangesRow(post, now)), changesGroup, now),
    // The number counts every late post, as the list behind it does. A post on its own does not stand here twice
    late: lateRows.filter((row) => !changes.includes(row.post)),
  };
}

// The rows of "Needs attention", the most urgent first: what others wait for, then what is late, then the rest.
// More than three of one kind are one row. person: { canApprovePosts, canUpdatePost } and what
// getWaitingPlans needs. A list that did not load is empty
export function getNeedsAttentionRows({ approvals = [], tasks = [], posts = [], plans = [], followUps = [] }, person, now = new Date()) {
  const taskRows = getWaitingTaskRows(tasks, person.memberId, now);
  const planRows = getWaitingPlanRows(plans, person, now);
  const postRows = getPostRows(posts, person, now);

  const approvalsGroup = { id: "approvals", kind: "approval", title: "posts to approve", to: NOTIFICATIONS_PATH, action: "Open approvals", sinceWords: "First planned for" };
  const followUpsGroup = { id: "follow-ups", kind: "followUp", title: "overdue follow-ups", to: FOLLOW_UPS_PATH, action: "Open follow-ups", isLate: true };

  return [
    ...inArea("posts", groupRows(approvals.map(toApprovalRow), approvalsGroup, now)),
    ...inArea("plans", planRows.soon),
    ...inArea("tasks", taskRows.reviews),
    ...inArea("tasks", taskRows.late),
    ...inArea("leads", groupRows(followUps.map((followUp) => toFollowUpRow(followUp, now)), followUpsGroup, now)),
    ...inArea("posts", postRows.changes),
    ...inArea("plans", planRows.rejected),
    ...inArea("plans", planRows.later),
    ...inArea("posts", postRows.late),
    ...inArea("tasks", taskRows.followed),
  ];
}

// The areas with something waiting, and how many things. A row for many counts as many
export function countByArea(rows) {
  return NEEDS_YOU_AREAS.map((area) => ({
    ...area,
    count: rows.filter((row) => row.area === area.id).reduce((total, row) => total + (row.count ?? 1), 0),
  })).filter((area) => area.count > 0);
}
