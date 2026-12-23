import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLayout } from "@/components/layout/PageLayout";
import { PromisedPostsTable } from "@/components/projects/PromisedPostsTable";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import { ProjectsTabs } from "@/components/projects/ProjectsTabs";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchProjects } from "@/services/projects/projectsService";
import { getDaysOfMonth, getMonthProgress, sortByBehind } from "@/utils/projects/monthProgress";
import { buildPromisedPostsCards } from "@/utils/projects/projectNumbers";
import { filterProjectsByStatus } from "@/utils/projects/projectStatus";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// What the social media projects promised for this month, and which of them are behind
export function PromisedPostsPage() {
  const [status, setStatus] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const today = new Date();
  const { from, to } = getDaysOfMonth(today);

  // Fetch the projects, and their posts of this month
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });
  const posts = useQuery({ queryKey: QUERY_KEYS.POSTS_LIST(from, to), queryFn: () => fetchPosts({ from, to }) });
  const isLoading = projects.isPending || posts.isPending;
  const reload = () => {
    void projects.refetch();
    void posts.refetch();
  };

  const rows = (projects.data ?? []).map((project) => ({
    project,
    progress: getMonthProgress(project, posts.data ?? [], today),
  }));
  const shownProjects = filterProjectsByStatus(projects.data ?? [], status).filter((project) =>
    matchesTableSearch(searchQuery, [
      project.project_name,
      project.clients?.client_name,
      project.team_members?.member_name,
    ]),
  );
  const shownRows = sortByBehind(rows.filter((row) => shownProjects.includes(row.project)));

  return (
    <PageLayout
      heading="Projects"
      description="What we promised clients for this month, and what is done. The projects that are behind are on top."
      tabs={<ProjectsTabs activeId="promised-posts" />}
      error={projects.error?.message ?? posts.error?.message}
      onRetry={reload}
    >
      {projects.isLoadingError || posts.isLoadingError ? null : (
        <>
          <StatsCards cards={buildPromisedPostsCards(rows, today)} isLoading={isLoading} />
          <PromisedPostsTable
            rows={shownRows}
            isLoading={isLoading}
            emptyPicture={rows.length > 0 ? "nothing-found" : "no-projects"}
            emptyMessage={rows.length > 0 ? "No projects match the search and filter." : "No social media projects yet."}
            filters={
              <ProjectFilters
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                status={status}
                onStatusChange={setStatus}
                disabled={isLoading}
              />
            }
          />
        </>
      )}
    </PageLayout>
  );
}
