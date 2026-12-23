import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { CommitmentBar } from "@/components/projects/CommitmentBar";
import { PROJECTS_BEHIND_LIMIT } from "@/constants/dashboard/dashboard";
import { buildProjectDetailPath, PROJECT_COMMITMENTS_PATH } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchAllProjects } from "@/services/projects/projectsService";
import { getDaysOfMonth, getMonthProgress, getProgressLabel, sortByBehind } from "@/utils/projects/monthProgress";

// One project: how many of its promised posts are done, and how many it is behind
function renderProject({ project, progress }) {
  return (
    <li key={project.id} className="space-y-2 px-4 py-3 sm:px-5">
      <div className="flex items-start justify-between gap-3">
        <Link to={buildProjectDetailPath(project.id)} className="min-w-0 font-semibold wrap-anywhere hover:underline">
          {project.project_name}
        </Link>
        <span className="shrink-0 text-xs font-semibold text-destructive">{getProgressLabel(progress)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <CommitmentBar {...progress} />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {progress.done} of {progress.promised} posted
        </span>
      </div>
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
      title="Projects behind"
      parts={[
        { name: "projects", query: projects },
        { name: "posts", query: posts },
      ]}
      rows={sortByBehind(behind).slice(0, PROJECTS_BEHIND_LIMIT)}
      renderRow={renderProject}
      empty={<p className="px-4 py-6 text-muted-foreground sm:px-5">Every project is on track this month.</p>}
    >
      <div className="border-t px-4 py-3 sm:px-5">
        <Link to={PROJECT_COMMITMENTS_PATH} className="font-semibold text-primary hover:underline">
          See all commitments
        </Link>
      </div>
    </DashboardCard>
  );
}
