import { useState } from "react";
import { useSearchParams } from "react-router";

import {
  buildPostsDayPath,
  parseAddPostPrefillDate,
  parseAddPostPrefillProject,
  parseAddPostReturnToDay,
  parseAddPostReturnToProject,
  POSTS_MANAGEMENT_PATH,
} from "@/features/posts-management/constants/routes";
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";

/** Where the Add Posts page was opened from (read once from the URL) and where "Back" goes. */
export function useAddPostsEntry() {
  const [searchParams] = useSearchParams();
  const [entry] = useState(() => ({
    date: parseAddPostPrefillDate(searchParams),
    returnToDay: parseAddPostReturnToDay(searchParams),
    returnToProject: parseAddPostReturnToProject(searchParams),
    project: parseAddPostPrefillProject(searchParams),
  }));

  const backPath =
    entry.returnToProject && entry.project?.projectId
      ? buildProjectDetailPath(entry.project.projectId)
      : entry.returnToDay && entry.date
        ? buildPostsDayPath(entry.date)
        : POSTS_MANAGEMENT_PATH;
  const backLabel = entry.returnToProject
    ? "Back to project"
    : entry.returnToDay && entry.date
      ? "Back to day"
      : "Back to posts";

  return {
    entryDate: entry.date,
    prefillProject: entry.project,
    lockProject: entry.returnToProject && Boolean(entry.project?.projectId),
    backPath,
    backLabel,
  };
}
