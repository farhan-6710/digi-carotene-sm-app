import { useCallback, useState } from "react";

import { useContentSelection } from "@/features/production-planner/hooks/useContentSelection";
import type { UseMoveContentsToPostsOptions } from "@/features/production-planner/types/hooks";
import { canMoveContentToPosts, toPostFromContent } from "@/features/production-planner/utils/moveContentsToPostsUtils";
import { getProjectDisplayLabel } from "@/features/sm-projects/utils/projectFormUtils";
import { createPost } from "@/services/posts/postMutationsService";
import { updateProductionPlanItem } from "@/services/production/productionPlanItemsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";
import { showToast } from "@/shared/utils/showToast";

/** Pick shoot-completed contents and create calendar posts for them on one project. */
export function useMoveContentsToPosts(options: UseMoveContentsToPostsOptions) {
  const { clientId, planShootDate, contents, enabled, reload, setError } = options;
  const selection = useContentSelection(contents);
  const { selectedIds, clearSelection } = selection;
  const { run, isRunning: isMoving } = useAsyncAction(setError);
  const [moveOpen, setMoveOpen] = useState(false);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projects, setProjects] = useState<{ id: string; label: string }[]>([]);

  const openMoveTo = useCallback(async () => {
    if (selectedIds.length === 0) {
      showToast("info", "Select at least one shoot-completed content.");
      return;
    }
    setMoveOpen(true);
    setIsLoadingProjects(true);
    try {
      const rows = await fetchProjectsByClientId(clientId);
      setProjects(
        rows.filter((row) => row.is_active).map((row) => ({ id: row.id, label: getProjectDisplayLabel(row) })),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load projects.";
      setError(message);
      showToast("error", message);
      setMoveOpen(false);
    } finally {
      setIsLoadingProjects(false);
    }
  }, [clientId, selectedIds.length, setError]);

  const moveToProject = useCallback(
    async (projectId: string) => {
      if (selectedIds.length === 0) return;
      await run(
        async () => {
          let moved = 0;
          try {
            for (const contentId of selectedIds) {
              const content = contents.find((item) => item.id === contentId);
              if (!content || !canMoveContentToPosts(content)) continue;
              const post = await createPost(toPostFromContent(content, projectId, planShootDate));
              await updateProductionPlanItem(contentId, { movedToPostId: post.id });
              moved += 1;
            }
          } catch (err) {
            // Earlier contents may already be moved, so refresh before showing the error.
            await reload();
            throw err;
          }
          showToast(
            "success",
            moved === 1 ? "1 content moved to the postings calendar." : `${moved} contents moved to the postings calendar.`,
          );
          clearSelection();
          setMoveOpen(false);
          await reload();
        },
        { errorMessage: "Failed to move content to posts." },
      );
    },
    [clearSelection, contents, planShootDate, reload, run, selectedIds],
  );

  return { enabled, ...selection, moveOpen, setMoveOpen, openMoveTo, moveToProject, projects, isLoadingProjects, isMoving };
}
