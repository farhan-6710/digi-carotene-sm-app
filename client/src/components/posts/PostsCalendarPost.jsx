import { Link } from "react-router";

import { POST_STATUS_ICONS } from "@/constants/posts/postStatusIcons";
import { statusLabels, statusText } from "@/constants/posts/postsManagement";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { getPostTitle } from "@/utils/posts/postNames";

// One post in a day of the calendar: the sign of its status, the title, the client, and whether it is late or was posted late
export function PostsCalendarPost({ post }) {
  const Icon = POST_STATUS_ICONS[post.status];
  const title = getPostTitle(post);
  const lateNote = getLateNote(post);

  return (
    <Link
      to={buildPostDetailPath(post.id)}
      title={[title, post.to_be_posted_time, statusLabels[post.status]].join(" · ")}
      className="block rounded-sm border bg-background px-1.5 py-1 text-xs outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-brand"
    >
      <span className="flex gap-1.5">
        <Icon className={cn("mt-0.5 size-3.5 shrink-0", statusText[post.status])} aria-hidden="true" />
        <span className="line-clamp-2 min-w-0 font-medium wrap-break-word">{title}</span>
      </span>
      <span className="block truncate text-muted-foreground">{post.client_name ?? post.project_name}</span>
      {lateNote ? <span className="block text-destructive">{lateNote}</span> : null}
      {wasPostedLate(post) ? <span className="block text-muted-foreground">Posted late</span> : null}
      <span className="sr-only">{statusLabels[post.status]}</span>
    </Link>
  );
}
