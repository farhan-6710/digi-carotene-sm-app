import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { statusLabels } from "@/constants/posts/postsManagement";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { getLateNote } from "@/utils/posts/lateNote";
import { getPostColor } from "@/utils/posts/postColor";
import { getPostTitle } from "@/utils/posts/postNames";

// A post in the hours of the calendar, in the colour of its status. isSmall: in a week
export function PostBlock({ post, isSmall }) {
  const title = getPostTitle(post);
  const lateNote = getLateNote(post);
  const place = post.client_name ?? post.project_name;

  return (
    <Link
      to={buildPostDetailPath(post.id)}
      title={[title, place, post.to_be_posted_time, statusLabels[post.status], lateNote].filter(Boolean).join(" · ")}
      style={{ "--status": getPostColor(post) }}
      className="relative flex min-w-0 items-center justify-between gap-3 rounded-md border-l-4 border-l-(--status) bg-[color-mix(in_oklab,var(--status)_14%,var(--card))] px-2 py-1 text-xs outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-primary dark:hover:brightness-110"
    >
      <span className="min-w-0">
        <span className="block wrap-break-word font-medium max-sm:line-clamp-2 sm:truncate">{title}</span>
        <span className="block truncate text-muted-foreground">{post.to_be_posted_time}</span>
        <span className="block wrap-break-word text-muted-foreground max-sm:line-clamp-2 sm:truncate">{place}</span>
      </span>
      <span className="sr-only">{[statusLabels[post.status], lateNote].filter(Boolean).join(", ")}</span>
      {isSmall ? null : (
        <span aria-hidden="true" className="hidden shrink-0 flex-col items-end gap-0.5 sm:flex">
          <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} className="text-xs" />
          {lateNote ? <span className="text-destructive">{lateNote}</span> : null}
        </span>
      )}
    </Link>
  );
}
