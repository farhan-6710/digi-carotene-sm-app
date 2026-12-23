import { format, parseISO } from "date-fns";

import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { statusBadgeStyles, statusLabels } from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";
import { getUpcomingPosts } from "@/utils/client-portal/upcomingPosts";

// The next posts of the client on Home
export function ClientUpcomingPosts({ posts, isLoading }) {
  const upcoming = getUpcomingPosts(posts);

  if (isLoading) return <RowsSkeleton className="px-6" />;

  if (upcoming.length === 0) {
    return <DataTableEmpty picture="free-day" message="No upcoming posts on the calendar." />;
  }

  return (
    <ul className="divide-y divide-border">
      {upcoming.map((post) => (
        <li key={post.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {post.post_title?.trim() || "Untitled post"}
            </p>
            <p className="text-xs text-muted-foreground">
              {post.project_name ? `${post.project_name} · ` : ""}
              {format(parseISO(post.to_be_posted_date), "MMM d, yyyy")}
              {post.to_be_posted_time ? ` · ${post.to_be_posted_time}` : ""}
            </p>
          </div>
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", statusBadgeStyles[post.status])}>
            {statusLabels[post.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}
