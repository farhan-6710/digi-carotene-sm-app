import { Link } from "react-router";

import { PostLinksList } from "@/features/posts-management/components/PostLinksList";
import { PostPlatformChips } from "@/features/posts-management/components/PostPlatformChips";
import { postTypeLabels, statusBadgeStyles, statusLabels } from "@/features/posts-management/constants/postsManagement";
import { buildPostsDayPath } from "@/features/posts-management/constants/routes";
import type { PostDetailSummaryProps } from "@/features/posts-management/types/components";
import { formatPostSchedule, listPostLinks } from "@/features/posts-management/utils/postDetailUtils";
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";
import { DetailRow } from "@/features/posts-management/components/DetailRow";
import { cn } from "@/shared/lib/utils";
import { parseUrlDateParam } from "@/shared/utils/urlDateParams";

export function PostDetailSummary({ post }: PostDetailSummaryProps) {
  const socials = (post.socials ?? []).filter(Boolean);
  const scheduleDate = parseUrlDateParam(post.to_be_posted_date);
  const scheduleLabel = formatPostSchedule(post.to_be_posted_date, post.to_be_posted_time);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Post details</p>
        <p className="mt-2 text-base font-semibold text-foreground">{post.post_title?.trim() || "Untitled post"}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", statusBadgeStyles[post.status])}>
            {statusLabels[post.status]}
          </span>
          <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
            {postTypeLabels[post.post_type]}
          </span>
        </div>
      </div>

      <div className="divide-y divide-border">
        <DetailRow label="Client" value={post.client_name?.trim() || "—"} />
        <DetailRow
          label="Project"
          value={
            <Link to={buildProjectDetailPath(post.project_id)} className="text-primary hover:underline">
              {post.project_name?.trim() || "Unknown project"}
            </Link>
          }
        />
        <DetailRow
          label="To be posted"
          value={
            scheduleDate ? (
              <Link to={buildPostsDayPath(scheduleDate)} className="text-primary hover:underline">
                {scheduleLabel}
              </Link>
            ) : (
              scheduleLabel
            )
          }
        />
        <DetailRow label="Posted on" value={formatPostSchedule(post.posted_date, post.posted_time)} />
        <DetailRow label="Platforms" value={<PostPlatformChips platforms={socials} />} />
        <DetailRow label="Post links" value={<PostLinksList links={listPostLinks(socials, post.post_links ?? {})} />} />
      </div>
    </div>
  );
}
