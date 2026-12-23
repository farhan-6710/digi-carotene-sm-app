import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { movePlanContentToPost } from "@/services/production-plans/planContentsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { showToast } from "@/utils/shared/showToast";

// Picks a project of the client and creates a post there for each selected content
export function MoveContentsToProjectDialog({ clientId, contentIds, open, onOpenChange, onMoved }) {
  const queryClient = useQueryClient();
  const [projectId, setProjectId] = useState("");
  const count = contentIds.length;

  // Fetch the projects of the client. Only active ones can get posts
  const projects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
    enabled: open,
  });
  const options = (projects.data ?? [])
    .filter((project) => project.is_active)
    .map((project) => ({ value: project.id, label: getProjectDisplayLabel(project) }));

  const changeOpen = (next) => {
    if (!next) setProjectId("");
    onOpenChange(next);
  };

  // Move the contents one by one. When one fails, the ones before it are already moved, so always refresh
  const moveMutation = useMutation({
    mutationFn: async () => {
      for (const contentId of contentIds) await movePlanContentToPost(contentId, projectId);
    },
    onSuccess: () => {
      showToast("success", `${count} ${count === 1 ? "content" : "contents"} moved to the postings calendar.`);
      onMoved();
      changeOpen(false);
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => Promise.all([refreshProductionPlans(queryClient), refreshPosts(queryClient)]),
  });
  const isMoving = moveMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isMoving && changeOpen(isOpen)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Move to project</DialogTitle>
          <DialogDescription>
            Create {count} post{count === 1 ? "" : "s"} on the postings calendar under one of this client&apos;s SM
            projects.
          </DialogDescription>
        </DialogHeader>

        {projects.isLoadingError ? (
          <ErrorBanner message={projects.error.message} onRetry={() => void projects.refetch()} />
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">SM project</p>
            <ComboBox
              value={projectId}
              onChange={setProjectId}
              options={options}
              isLoading={projects.isPending}
              disabled={isMoving || (!projects.isPending && options.length === 0)}
              placeholder="Select an SM project"
              listTitle="Select SM project"
              emptyMessage="No SM projects found for this client."
              mode="value"
            />
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isMoving}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" disabled={!projectId || isMoving} onClick={() => moveMutation.mutate()}>
            {isMoving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {isMoving ? "Moving…" : "Move to calendar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
