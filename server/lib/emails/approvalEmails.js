import { getAdmins } from "../admins";
import { cleanText } from "../cleanText";
import { emailTeam } from "./emailTeam";
import { can, getScope } from "../permissions";
import { CONTENT_TABLE } from "../plans/planContentColumns";

// The title of a post in quotes, for the email
const getTitle = (post) => `"${cleanText(post.postTitle) ?? "Untitled post"}"`;

// The team members who may answer a post request of this project: their role approves posts, and it reads every post
// or they manage the project, created it or work on it now. The same rule as the list on the Notifications page
async function getApproverIds(supabase, projectId) {
  const { data: project } = await supabase
    .from("dc_sm_projects")
    .select("manager_id, created_by, team:dc_sm_project_team_members ( member_id )")
    .eq("id", projectId)
    .is("team.ended_at", null)
    .maybeSingle()
    .throwOnError();
  // Null when the role of the person who asks sees posts but no projects. Then only those who read every post are left
  const projectIds = project
    ? [project.manager_id, project.created_by, ...project.team.map((row) => row.member_id)]
    : [];

  const { data: people } = await supabase
    .from("dc_team_members")
    .select("id, role:dc_roles ( is_admin, permissions )")
    .throwOnError();
  const members = people.map(({ id, role }) => ({ id, is_admin: role?.is_admin, permissions: role?.permissions }));
  return members
    .filter((member) => can(member, "posts.approve"))
    .filter((member) => getScope(member, "posts.read") === "all" || projectIds.includes(member.id))
    .map((member) => member.id);
}

// A post for a past day waits for approval: email everyone who may answer
export async function emailPostApprovers(locals, post) {
  await emailTeam({
    locals,
    memberIds: await getApproverIds(locals.supabase, post.projectId),
    permission: "posts.approve",
    words: `asks you to approve the post ${getTitle(post)}`,
    path: "/team-portal/notifications",
  });
}

// A request is answered: email the person who asked. postId is null when it was rejected.
// The reason stays in the app, so it is not in the email
export async function emailPostRequester(locals, request, postId) {
  await emailTeam({
    locals,
    memberIds: [request.requested_by_team_member_id],
    permission: "posts.read",
    words: `${postId ? "approved" : "rejected"} your post ${getTitle(request.post_payload)}`,
    path: postId ? `/team-portal/posts/${postId}` : "/team-portal/posts",
  });
}

const getApprovals = (content) => [content.manager_approval, content.shoot_incharge_approval, content.client_approval];
const countRejected = (content) => getApprovals(content).filter((approval) => approval === "rejected").length;
const isApproved = (content) => getApprovals(content).every((approval) => approval === "approved");

// True when every content of the plan has all three approvals
async function isPlanApproved(supabase, planId) {
  const { data } = await supabase
    .from(CONTENT_TABLE)
    .select("id")
    .eq("production_plan_id", planId)
    .or("manager_approval.neq.approved,shoot_incharge_approval.neq.approved,client_approval.neq.approved")
    .limit(1)
    .throwOnError();
  return data.length === 0;
}

// The approvals of plan content changed: email the plan's people when it was rejected, or when the whole plan is now
// approved. The same rule as the notifications in the app (dc_notify_plan_approvals in the database)
export async function emailPlanApprovals(locals, before, after) {
  const { supabase } = locals;
  const planId = after.production_plan_id;
  const isRejected = countRejected(after) > countRejected(before);
  const isNowApproved = isApproved(after) && !isApproved(before);
  if (!isRejected && !isNowApproved) return;
  if (isNowApproved && !(await isPlanApproved(supabase, planId))) return;

  const { data: plan } = await supabase
    .from("dc_production_plans")
    .select("plan_name, manager_id, shoot_incharge_id, team:dc_production_plan_team_members ( member_id )")
    .eq("id", planId)
    .is("team.ended_at", null)
    .single()
    .throwOnError();
  // The admins are on the team of every plan, so they only get it as its manager or shoot incharge
  const admins = await getAdmins(supabase);
  const adminIds = admins.map((admin) => admin.id);
  const teamIds = plan.team.map((row) => row.member_id).filter((id) => !adminIds.includes(id));

  await emailTeam({
    locals,
    memberIds: [plan.manager_id, plan.shoot_incharge_id, ...teamIds],
    permission: "productionPlans.read",
    words: `${isRejected ? "rejected content in" : "gave the last approval for"} the plan "${plan.plan_name}"`,
    path: `/team-portal/plans/${planId}`,
  });
}
