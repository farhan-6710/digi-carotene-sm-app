import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { CommitmentsTable } from "@/components/projects/CommitmentsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PROJECT_COMMITMENTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { getDaysOfMonth, getMonthProgress, sortByBehind } from "@/utils/projects/monthProgress";

const SHOWN_PROJECTS = 10;

// The active projects that are most behind with the posts they promised for this month
export function TopCommitments() {
  const today = new Date();
  const { from, to } = getDaysOfMonth(today);

  // Fetch every project the member may open, not only their own, and all posts of this month.
  // The clients report uses the same posts
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects });
  const posts = useQuery({
    queryKey: QUERY_KEYS.REPORT_POSTS(from, to),
    queryFn: () => fetchPosts({ all: true, from, to }),
  });
  const error = projects.error ?? posts.error;
  const reload = () => {
    void projects.refetch();
    void posts.refetch();
  };

  const rows = (projects.data ?? [])
    .filter((project) => project.is_active)
    .map((project) => ({ project, progress: getMonthProgress(project, posts.data ?? [], today) }));

  return (
    <>
      {error ? <ErrorBanner message={error.message} onRetry={reload} /> : null}
      {projects.isLoadingError || posts.isLoadingError ? null : (
        <CommitmentsTable
          rows={sortByBehind(rows).slice(0, SHOWN_PROJECTS)}
          isLoading={projects.isPending || posts.isPending}
          emptyMessage="No active social media projects."
          filters={
            <Link to={PROJECT_COMMITMENTS_PATH} className="font-medium text-primary hover:underline">
              View all
            </Link>
          }
        />
      )}
    </>
  );
}
