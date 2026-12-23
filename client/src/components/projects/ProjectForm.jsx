import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectFormFields } from "@/components/projects/ProjectFormFields";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { createProject, updateProject } from "@/services/projects/projectsService";
import { hasRequiredProjectFields, toProjectData, toProjectForm } from "@/utils/projects/projectFormUtils";
import { refreshProjects } from "@/utils/projects/refreshProjects";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside ProjectFormDialog. project: null adds a new one
export function ProjectForm({ project, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toProjectForm(project));

  // Update the project, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = toProjectData(form);
      return project ? updateProject(project.id, data) : createProject(data);
    },
    onSuccess: () => {
      showToast("success", `"${form.projectName.trim()}" ${project ? "updated" : "added"} successfully.`);
      refreshProjects(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{project ? "Edit Project" : "Add Project"}</DialogTitle>
        <DialogDescription>
          Link a client, set social profile URLs, assign a manager, and add optional team members. Posts are created
          against projects.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <ProjectFormFields project={project} form={form} setForm={setForm} isSaving={isSaving} />
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        {project ? (
          <Button variant="destructive-outline" onClick={onDelete} className="mr-auto" disabled={isSaving}>
            Remove Project
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={!hasRequiredProjectFields(form) || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : project ? "Save Changes" : "Add Project"}
        </Button>
      </DialogFooter>
    </>
  );
}
