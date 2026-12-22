import { useMemo, useState } from "react";

import { ClientPostsTable } from "@/components/client-portal/ClientPostsTable";
import { useClientPortal } from "@/hooks/client-portal/useClientPortal";
import { useProjectPostsFilters } from "@/hooks/projects/useProjectPostsFilters";
import { PageLayout } from "@/components/layout/PageLayout";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

export function ClientPostsPage() {
  const { posts, loading, error } = useClientPortal();
  const [searchQuery, setSearchQuery] = useState("");
  const { filteredPosts: statusPosts, statusFilter, setStatusFilter } =
    useProjectPostsFilters(posts);
  const filteredPosts = useMemo(
    () =>
      statusPosts.filter((post) =>
        matchesTableSearch(searchQuery, [
          post.post_title,
          post.project_name,
          (post.socials ?? []).join(" "),
          post.status,
        ]),
      ),
    [statusPosts, searchQuery],
  );

  return (
    <PageLayout
      heading="My Posts"
      description="Read-only view of every post scheduled for your brand."
      error={error && !loading ? error : null}
    >
      {error && posts.length === 0 ? null : (
        <ClientPostsTable
          posts={filteredPosts}
          isLoading={loading}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}
    </PageLayout>
  );
}
