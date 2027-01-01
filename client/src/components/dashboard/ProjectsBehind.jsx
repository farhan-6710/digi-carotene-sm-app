import { useQuery } from "@tanstack/react-query";
import { TrendingDown } from "lucide-react";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { Badge } from "@/components/reui/badge";
import { CardLink } from "@/components/shared/CardLink";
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
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-2.5 sm:grid-cols-[minmax(0,1fr)_11rem_6rem]"
    >
      <div className="min-w-0 wrap-anywhere">
        <Link to={buildProjectDetailPath(project.id)} className="font-semibold hover:underline">
          {project.project_name}
        </Link>
        <p className="text-xs text-muted-foreground">
          {progress.done} of {progress.promised} posted
        </p>
      </div>
      <Badge variant="destructive-light" className="justify-self-end sm:order-last">
        {getProgressLabel(progress)}
      </Badge>
      <PromisedPostsBar {...progress} className="max-w-none max-sm:col-span-2" />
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
    queryFn: () => fetchPosts({ from, to }),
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
        <CardLink to={PROMISED_POSTS_PATH}>
          <span>
            All<span className="max-sm:sr-only"> promised posts</span>
          </span>
        </CardLink>
      }
      parts={[
        { name: "projects", query: projects },
        { name: "posts", query: posts },
      ]}
      rows={sortByBehind(behind).slice(0, PROJECTS_BEHIND_LIMIT)}
      renderRow={renderProject}
      emptyPicture="no-results"
      empty="Every project is on track this month."
      footer="The line in the bar is today. A project is behind when its bar ends before the line."
    />
  );
}
