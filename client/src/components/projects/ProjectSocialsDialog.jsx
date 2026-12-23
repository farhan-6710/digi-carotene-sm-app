import { useState } from "react";
import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectSocialFields } from "@/components/projects/ProjectSocialFields";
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
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { updateProjectSocials } from "@/services/projects/projectsService";
import { toSocialsData, toSocialsForm } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// For those who may change only the social links of a project
export function ProjectSocialsDialog({ project, open, onOpenChange }) {
  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
        <ProjectSocialsForm project={project} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ProjectSocialsForm({ project, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toSocialsForm(project));

  // Save the social links. The server checks them, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => updateProjectSocials(project.id, toSocialsData(form)),
    onSuccess: () => {
      showToast("success", `Social links for "${project.project_name}" updated.`);
      refreshProjects(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>Edit social links</DialogTitle>
        <DialogDescription>
          Update Facebook, Instagram, LinkedIn, YouTube, and Google profile URLs for this project.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <ProjectSocialFields
          values={form}
          onFieldChange={(field, value) => setForm((current) => ({ ...current, [field]: value }))}
          disabled={isSaving}
        />
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : "Save social links"}
        </Button>
      </DialogFooter>
    </>
  );
}
