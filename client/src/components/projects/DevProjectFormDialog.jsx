import { useState } from "react";

import { DeleteProjectDialog } from "@/components/projects/DeleteProjectDialog";
import { DevProjectForm } from "@/components/projects/DevProjectForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { deleteDevProject } from "@/services/projects/devProjectsService";

// Adds or edits a development project. project: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function DevProjectFormDialog({ project, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another project starts with a fresh form */}
          <DevProjectForm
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
          title="Delete development project?"
          description="This cannot be undone."
          confirmLabel="Delete"
          deleteProject={deleteDevProject}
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
