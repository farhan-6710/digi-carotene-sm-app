import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { postTypeLabels, statusLabels } from "@/constants/posts/postsManagement";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { getPostPlace, getPostTitle } from "@/utils/posts/postNames";

// One post of the chosen day: its time, title, status, and whose it is. On a very narrow phone the time stands above
export function PostsDayPost({ post }) {
  const lateNote = getLateNote(post);

  return (
    <li>
      <Link
        to={buildPostDetailPath(post.id)}
        className="flex gap-x-3 gap-y-1 rounded-xl border bg-background px-3 py-2.5 outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary max-sm:flex-wrap"
      >
        <span className="w-18 shrink-0 whitespace-nowrap tabular-nums">{post.to_be_posted_time || "No time"}</span>
        <span className="grid min-w-0 flex-1 gap-1 max-sm:basis-56">
          <span className="font-semibold wrap-anywhere">{getPostTitle(post)}</span>
          <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
          <span className="text-xs text-muted-foreground wrap-anywhere">
            {[postTypeLabels[post.post_type], getPostPlace(post)].filter(Boolean).join(" · ")}
          </span>
          {lateNote ? <span className="text-xs text-destructive">{lateNote}</span> : null}
          {wasPostedLate(post) ? <span className="text-xs text-muted-foreground">Posted late</span> : null}
        </span>
      </Link>
    </li>
  );
}
