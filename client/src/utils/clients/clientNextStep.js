import { buildAddPostsPath, buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import { formatClientDate, getRenewal } from "@/utils/clients/clientAccountUtils";
import { getComingUp } from "@/utils/clients/clientComingUp";
import { buildLatePostsPath, countLatePosts } from "@/utils/clients/clientNumbers";
import { daysAwayText } from "@/utils/production-plans/shootDay";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// What to do next for a client, the most urgent first: { text, action, to }. Without `to` the action opens the form of
// the client. permission: what the action needs. Null when there is nothing to do. smProject: the social media project that new posts belong to
export function getClientNextStep({ client, posts, plans, hasProjects, smProject }, now = new Date()) {
  if (!client.is_active || client.lifecycle === "churned") return null;

  const late = countLatePosts(posts, now);
  if (late > 0) {
    return {
      text: late === 1 ? "1 post is late." : `${late} posts are late.`,
      action: "See late posts",
      to: buildLatePostsPath(client.id),
    };
  }

  const renewal = getRenewal(client, now);
  if (renewal?.isLate) {
    return { text: `The contract ended on ${formatClientDate(client.renewal_date)}. Is it renewed?`, action: "Set new date" };
  }
  if (renewal?.isSoon) {
    return { text: `The contract ends on ${formatClientDate(client.renewal_date)}. Ask if they renew it.`, action: "Set new date" };
  }

  if (!hasProjects) return { text: "Add their first project.", action: "Go to projects", to: PROJECTS_PATH, permission: "projects.create" };
  if (!posts) return null;

  const [next] = getComingUp(posts, plans, serializeUrlDate(now));
  if (next?.kind === "shoot") {
    return {
      text: `Shoot of ${next.plan.plan_name}, ${daysAwayText(next.date, now).toLowerCase()}.`,
      action: "Open plan",
      to: buildProductionPlanDetailPath(next.id),
    };
  }
  if (next) {
    return {
      text: `${next.post.post_title || "A post without a title"} goes out ${daysAwayText(next.date, now).toLowerCase()}.`,
      action: "Open post",
      to: buildPostDetailPath(next.id),
    };
  }
  if (!smProject) return null;
  return {
    text: "Plan the next posts.",
    action: "Add posts",
    to: buildAddPostsPath({ projectId: smProject.id, projectName: smProject.project_name }),
    permission: "posts.create",
  };
}
