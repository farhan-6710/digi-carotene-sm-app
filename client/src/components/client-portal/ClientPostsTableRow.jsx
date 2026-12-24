import { ClientPostStatus } from "@/components/client-portal/ClientPostStatus";
import { PostLinksList } from "@/components/posts/PostLinksList";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { CLIENT_POSTS_TABLE } from "@/constants/client-portal/postsTable";
import { postTypeLabels } from "@/constants/posts/postsManagement";
import { cn } from "@/lib/utils";
import { getPostDay, getPostTime } from "@/utils/client-portal/clientPosts";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { listPostLinks } from "@/utils/posts/postDetailUtils";
import { getPostTitle } from "@/utils/posts/postNames";

// One post of the client. When it is posted and has links, the platforms open it there
export function ClientPostsTableRow({ post }) {
  const platforms = post.socials ?? [];
  const links = post.status === "posted" ? listPostLinks(platforms, post.post_links ?? {}) : [];

  return (
    <div className={cn("grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5", CLIENT_POSTS_TABLE.gridClass)}>
      <div>
        <p className="font-semibold wrap-anywhere">{getPostTitle(post)}</p>
        <p className="text-xs font-normal text-muted-foreground">
          {[postTypeLabels[post.post_type], post.project_name].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="max-md:basis-full!">{toDayAndTimeText(getPostDay(post), getPostTime(post))}</p>
      <div>{links.length > 0 ? <PostLinksList links={links} /> : platforms.join(", ") || <EmptyCell />}</div>
      <div>
        <ClientPostStatus post={post} />
      </div>
    </div>
  );
}
