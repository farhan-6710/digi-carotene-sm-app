import { useQuery } from "@tanstack/react-query";
import { TrendingDown } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { PromisedPostsBar } from "@/components/projects/PromisedPostsBar";
import { PROJECTS_BEHIND_LIMIT } from "@/constants/dashboard/dashboard";
import { buildProjectDetailPath, PROMISED_POSTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { getDaysOfMonth, getMonthProgress, getProgressLabel, sortByBehind } from "@/utils/projects/monthProgress";

// One project: how many of its promised posts are done, and how many it is behind
function renderProject({ project, progress }) {
  return (
    <li
      key={project.id}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_11rem_7rem_5.5rem]"
    >
      <Link to={buildProjectDetailPath(project.id)} className="font-semibold wrap-anywhere hover:underline">
        {project.project_name}
      </Link>
      <span className="text-right text-xs font-semibold text-destructive sm:order-last">{getProgressLabel(progress)}</span>
      <PromisedPostsBar {...progress} />
      <span className="text-right text-xs text-muted-foreground tabular-nums">
        {progress.done} of {progress.promised} posted
      </span>
    </li>
  );
}

// The active social media projects that are most behind with the posts they promised for this month
export function ProjectsBehind() {
  const today = new Date();
  const { from, to } = getDaysOfMonth(today);

  // Fetch every project the member may open, not only their own, and all posts of this month.
  // The clients report uses the same posts
  const projects = useQuery({ queryKey: QUERY_KEYS.ALL_SM_PROJECTS, queryFn: fetchAllProjects });
  const posts = useQuery({
    queryKey: QUERY_KEYS.REPORT_POSTS(from, to),
    queryFn: () => fetchPosts({ all: true, from, to }),
  });

  // Without both lists nobody can say who is behind
  const hasBoth = projects.data && posts.data;
  const behind = (hasBoth ? projects.data : [])
    .filter((project) => project.is_active)
    .map((project) => ({ project, progress: getMonthProgress(project, posts.data, today) }))
    .filter(({ progress }) => progress.behindBy > 0);

  return (
    <DashboardCard
      icon={TrendingDown}
      title="Projects behind"
      link={
        <DashboardCardLink to={PROMISED_POSTS_PATH}>
          <span>
            All<span className="max-sm:sr-only"> promised posts</span>
          </span>
        </DashboardCardLink>
      }
      parts={[
        { name: "projects", query: projects },
        { name: "posts", query: posts },
      ]}
      rows={sortByBehind(behind).slice(0, PROJECTS_BEHIND_LIMIT)}
      renderRow={renderProject}
      emptyPicture="no-results"
      empty="Every project is on track this month."
    >
      <p className="px-4 pb-1 text-xs text-muted-foreground max-sm:last:pb-4 sm:px-5">
        Posts promised to the client for this month. The line shows where the project should be today.
      </p>
    </DashboardCard>
  );
}
