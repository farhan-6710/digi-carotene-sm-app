import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientPostsTable } from "@/components/client-portal/ClientPostsTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useOwnClient } from "@/hooks/client-portal/useOwnClient";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { fetchPostsForClientId } from "@/services/posts/postsService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const NO_POSTS = [];

// Every post of the client, view only
export function ClientPostsPage() {
  const { clientId, clientQuery, problem } = useOwnClient();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch the posts
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(clientId),
    queryFn: () => fetchPostsForClientId(clientId),
    enabled: Boolean(clientId),
  });

  // The posts with the chosen status, then those that match the search
  const { filteredPosts, statusFilter, setStatusFilter } = useProjectPostsFilters(posts.data ?? NO_POSTS);
  const shownPosts = filteredPosts.filter((post) =>
    matchesTableSearch(searchQuery, [
      post.post_title,
      post.project_name,
      (post.socials ?? []).join(" "),
      post.status,
    ]),
  );

  return (
    <PageLayout
      heading="My Posts"
      description="Read-only view of every post scheduled for your brand."
      error={problem ?? posts.error?.message}
      onRetry={problem ? undefined : () => void posts.refetch()}
    >
      {problem || posts.isLoadingError ? null : (
        <ClientPostsTable
          posts={shownPosts}
          isLoading={posts.isPending || clientQuery.isPending}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}
    </PageLayout>
  );
}
