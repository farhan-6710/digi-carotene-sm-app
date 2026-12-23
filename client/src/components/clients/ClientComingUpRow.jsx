import { format, parseISO } from "date-fns";
import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { postTypeLabels, statusLabels } from "@/constants/posts/postsManagement";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";

const formatDay = (date, today) => (date === today ? "Today" : format(parseISO(date), "EEE, MMM d"));

// One post or shoot in "Coming up", with a link to it. item: made by getComingUp
export function ClientComingUpRow({ item, today }) {
  const { kind, date, post, plan } = item;
  const isPost = kind === "post";

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
      <span className="w-24 shrink-0 text-muted-foreground">{formatDay(date, today)}</span>
      <span className="min-w-0 flex-1 basis-48">
        <Link
          to={isPost ? buildPostDetailPath(post.id) : buildProductionPlanDetailPath(plan.id)}
          className="font-medium wrap-anywhere hover:text-primary hover:underline"
        >
          {isPost ? post.post_title || "Post without a title" : plan.plan_name}
        </Link>
        <span className="block text-xs wrap-anywhere text-muted-foreground">
          {isPost ? `${postTypeLabels[post.post_type]} · ${post.project_name ?? "Project"}` : "Shoot"}
        </span>
      </span>
      {isPost ? <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} /> : null}
    </li>
  );
}
