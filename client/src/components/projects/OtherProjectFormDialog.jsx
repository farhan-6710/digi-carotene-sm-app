import { useState } from "react";

import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { OtherProjectForm } from "@/components/projects/OtherProjectForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { deleteOtherProject } from "@/services/projects/otherProjectsService";

// Adds or edits an other project. project: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function OtherProjectFormDialog({ project, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another project starts with a fresh form */}
          <OtherProjectForm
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
          title="Delete other project?"
          description="This cannot be undone."
          confirmLabel="Delete"
          deleteProject={deleteOtherProject}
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
