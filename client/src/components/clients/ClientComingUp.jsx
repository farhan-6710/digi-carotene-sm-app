import { ClientComingUpRow } from "@/components/clients/ClientComingUpRow";
import { CardLink } from "@/components/shared/CardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";
import { buildPostsPath } from "@/constants/routes/postsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { getComingUp } from "@/utils/clients/clientComingUp";
import { POSTS_CLIENTS_PARAM } from "@/utils/posts/postsUrlParams";
import { toIsoDay } from "@/utils/shared/isoDay";

// The next posts and shoots. When the posts did not load, the error stands above the shoots
function ComingUpList({ postsQuery, items, today }) {
  return (
    <>
      {postsQuery.isError ? (
        <ErrorBanner message={postsQuery.error.message} onRetry={() => void postsQuery.refetch()} />
      ) : null}
      <ul className="divide-y">
        {items.map((item) => (
          <ClientComingUpRow key={`${item.kind}-${item.id}`} item={item} today={today} />
        ))}
      </ul>
    </>
  );
}

// "Coming up" on the client page: the next posts and shoots. postsQuery: the posts of the client.
// A client who never had a post or shoot does not see it
export function ClientComingUp({ clientId, postsQuery, plans }) {
  const { can } = usePermission();
  const today = toIsoDay(new Date());
  const posts = postsQuery.data ?? [];
  const items = getComingUp(posts, plans, today);
  if (!postsQuery.isError && posts.length === 0 && items.length === 0) return null;

  return (
    <FadeIn>
      <SectionCard
        title="Coming up"
        description={postsQuery.data && items.length === 0 ? "No posts or shoots are planned." : null}
        aside={
          can("posts.read") ? (
            <CardLink to={buildPostsPath(null, { [POSTS_CLIENTS_PARAM]: clientId })}>All posts</CardLink>
          ) : null
        }
      >
        {postsQuery.isError || items.length > 0 ? (
          <ComingUpList postsQuery={postsQuery} items={items} today={today} />
        ) : null}
      </SectionCard>
    </FadeIn>
  );
}
