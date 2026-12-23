import { CalendarDays } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ClientPostStatus } from "@/components/client-portal/ClientPostStatus";
import { CLIENT_POSTS_PATH } from "@/constants/routes/clientPortalRoutes";
import { groupClientPosts } from "@/utils/client-portal/clientPosts";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { getPostTitle } from "@/utils/posts/postNames";

// One planned post: what it is, when it goes out, and how far it is
function renderPost(post) {
  return (
    <li key={post.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3">
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-semibold wrap-anywhere">{getPostTitle(post)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time)}
        </p>
      </div>
      <ClientPostStatus post={post} className="sm:w-40" />
    </li>
  );
}

// The next posts of the client on Home
export function ClientNextPosts({ posts }) {
  return (
    <DashboardCard
      icon={CalendarDays}
      title="Next posts"
      link={<DashboardCardLink to={CLIENT_POSTS_PATH}>All posts</DashboardCardLink>}
      parts={[{ name: "posts", query: posts }]}
      rows={groupClientPosts(posts.data ?? []).coming}
      renderRow={renderPost}
      emptyPicture="free-day"
      empty="No post is planned at the moment."
    />
  );
}
