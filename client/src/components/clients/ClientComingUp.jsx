import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { ClientComingUpRow } from "@/components/clients/ClientComingUpRow";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { buildPostsPath } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { countLatePosts, getComingUp } from "@/utils/clients/clientComingUp";
import { POSTS_CLIENTS_PARAM } from "@/utils/posts/postsManagementUrlParams";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// "Coming up" on the client page: the next posts and shoots, and how many posts are late
export function ClientComingUp({ clientId, plans }) {
  const today = serializeUrlDate(new Date());

  // Fetch the posts of the client using the posts API
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsByClientId(clientId),
  });
  const items = getComingUp(posts.data ?? [], plans, today);
  const lateCount = countLatePosts(posts.data ?? [], today);

  return (
    <FadeIn as="section" className="raised-card">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-4 sm:px-5">
        <div>
          <h2 className="section-title">Coming up</h2>
          {lateCount > 0 ? (
            <p className="mt-1 text-xs font-semibold text-destructive">
              {lateCount === 1 ? "1 post is late" : `${lateCount} posts are late`}
            </p>
          ) : null}
        </div>
        <Link
          to={buildPostsPath(null, { [POSTS_CLIENTS_PARAM]: clientId })}
          className="font-semibold text-primary hover:underline"
        >
          All posts
        </Link>
      </div>

      {posts.isPending ? <RowsSkeleton rows={3} className="px-4 sm:px-5" /> : null}
      {posts.isError ? (
        <div className="p-4 sm:p-5">
          <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} />
        </div>
      ) : null}
      {posts.data && items.length === 0 ? (
        <DataTableEmpty picture="free-day" message="No posts or shoots are planned yet." />
      ) : null}
      {posts.data && items.length > 0 ? (
        <ul className="divide-y">
          {items.map((item) => (
            <ClientComingUpRow key={`${item.kind}-${item.id}`} item={item} today={today} />
          ))}
        </ul>
      ) : null}
    </FadeIn>
  );
}
