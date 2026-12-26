import { ClientComingUpRow } from "@/components/clients/ClientComingUpRow";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";
import { buildPostsPath } from "@/constants/routes/postsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { getComingUp } from "@/utils/clients/clientComingUp";
import { POSTS_CLIENTS_PARAM } from "@/utils/posts/postsManagementUrlParams";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// "Coming up" on the client page: the next posts and shoots. postsQuery: the posts of the client.
// A client who never had a post or shoot does not see it
export function ClientComingUp({ clientId, postsQuery, plans }) {
  const { can } = usePermission();
  const today = serializeUrlDate(new Date());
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
            <DashboardCardLink to={buildPostsPath(null, { [POSTS_CLIENTS_PARAM]: clientId })}>All posts</DashboardCardLink>
          ) : null
        }
      >
        {postsQuery.isError || items.length > 0 ? (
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
        ) : null}
      </SectionCard>
    </FadeIn>
  );
}
