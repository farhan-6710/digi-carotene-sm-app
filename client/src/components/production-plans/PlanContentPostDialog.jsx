import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { DateTimePicker } from "@/components/shared/DateTimePicker";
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
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { movePlanContentToPost } from "@/services/production-plans/planContentsService";
import { fetchProjectsByClientId } from "@/services/projects/projectsService";
import { toDateAndTime } from "@/utils/posts/postDateTime";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { getProjectDisplayLabel } from "@/utils/projects/projectForm";
import { showToast } from "@/utils/shared/showToast";

// Asks when a shot content is posted and puts it in the calendar of Posts. title: also the word on the button.
// Show it only while it is open
export function PlanContentPostDialog({ content, clientId, title, onClose }) {
  const queryClient = useQueryClient();
  const [plannedFor, setPlannedFor] = useState(null);
  const [pickedProjectId, setPickedProjectId] = useState("");

  // Fetch the projects of the client. Only active ones can get posts
  const projects = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SM_PROJECTS(clientId),
    queryFn: () => fetchProjectsByClientId(clientId),
  });
  const options = (projects.data ?? [])
    .filter((project) => project.is_active)
    .map((project) => ({ value: project.id, label: getProjectDisplayLabel(project) }));

  // A client with one project needs no choice
  const projectId = options.length === 1 ? options[0].value : pickedProjectId;
  const dateAndTime = toDateAndTime(plannedFor);

  // Mark the content as shot and create its post
  const planMutation = useMutation({
    mutationFn: () => movePlanContentToPost(content.id, { project_id: projectId, planned_for: dateAndTime }),
    onSuccess: async () => {
      showToast("success", `"${content.item_name}" is in the calendar.`);
      await Promise.all([refreshProductionPlans(queryClient), refreshPosts(queryClient)]);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = planMutation.isPending;

  return (
    <Dialog open onOpenChange={() => !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Pick when &quot;{content.item_name}&quot; is posted. It goes into the calendar of Posts on that day, in the
            status Editing.
          </DialogDescription>
        </DialogHeader>

        <DateTimePicker
          label="Planned date *"
          value={plannedFor}
          onChange={setPlannedFor}
          required
          disabled={isSaving}
        />

        {projects.isLoadingError ? (
          <ErrorBanner message={projects.error.message} onRetry={() => void projects.refetch()} />
        ) : (
          <div className="space-y-2">
            <label htmlFor="plan-post-project" className={FIELD_LABEL_CLASS}>
              Project *
            </label>
            <ComboBox
              id="plan-post-project"
              value={projectId}
              onChange={setPickedProjectId}
              options={options}
              isLoading={projects.isPending}
              disabled={isSaving || (!projects.isPending && options.length === 0)}
              placeholder="Select project"
              listTitle="Social media projects"
              emptyMessage="This client has no active social media project."
              mode="value"
            />
            {projects.isSuccess && options.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                You have no active social media project of this client. Create one, or ask an admin to add you to it.
              </p>
            ) : null}
          </div>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" disabled={!projectId || !dateAndTime || isSaving} onClick={() => planMutation.mutate()}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {title}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
