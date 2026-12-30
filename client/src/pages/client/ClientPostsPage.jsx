import { useQuery } from "@tanstack/react-query";

import { ClientPostsTable } from "@/components/client-portal/ClientPostsTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { CLIENT_LIST_PARAM, CLIENT_POSTS_CHOICES } from "@/constants/client-portal/listChoices";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { groupClientPosts } from "@/utils/client-portal/clientPosts";

const SHOW_VALUES = CLIENT_POSTS_CHOICES.map(({ id }) => id);
const EMPTY_MESSAGES = {
  coming: "No post is planned at the moment.",
  posted: "Nothing is posted yet.",
  all: "No posts yet. You see them here as soon as we plan them.",
};

// Every post of the client, view only: what comes, what is posted, or all
export function ClientPostsPage() {
  const { clientId, problem } = useOwnClient();
  const [show, setShow] = useUrlParam(CLIENT_LIST_PARAM, "coming", SHOW_VALUES);

  // Fetch the posts
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsByClientId(clientId),
    enabled: Boolean(clientId),
  });
  const groups = groupClientPosts(posts.data ?? []);
  const choices = CLIENT_POSTS_CHOICES.map((choice) => ({
    ...choice,
    count: posts.data ? groups[choice.id].length : undefined,
  }));

  return (
    <PageLayout
      heading="Posts"
      description="See what we post for you, and when. You don't have to do anything here."
      error={problem ?? posts.error?.message}
      onRetry={problem ? undefined : () => void posts.refetch()}
      controls={problem || posts.isLoadingError ? null : <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />}
    >
      {problem || posts.isLoadingError ? null : (
        <FadeInOnChange tab={show}>
          <ClientPostsTable
            choice={show}
            posts={groups[show]}
            isLoading={posts.isPending}
            emptyMessage={EMPTY_MESSAGES[show]}
            hasStatusFilter={show !== "posted"}
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
