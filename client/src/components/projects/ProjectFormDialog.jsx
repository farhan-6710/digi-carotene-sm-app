import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { deleteProject } from "@/services/projects/projectsService";

// Adds or edits a social media project. project: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function ProjectFormDialog({ project, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another project starts with a fresh form */}
          <ProjectForm
            key={project?.id ?? "new"}
            project={project}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {project ? (
        <DeleteProjectDialog
          project={project}
          title="Remove project?"
          description="This permanently deletes the project. Posts linked to it must be removed first."
          confirmLabel="Remove project"
          deleteProject={deleteProject}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onDeleted={() => {
            close();
            onDeleted?.();
          }}
        />
      ) : null}
    </>
  );
}
