import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeleteTeamMemberDialog } from "@/components/team/DeleteTeamMemberDialog";
import { TeamMemberForm } from "@/components/team/TeamMemberForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Adds or edits a team member. member: null adds a new one. onDeleted: runs after a delete, such as to leave the page
export function TeamMemberFormDialog({ member, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another team member starts with a fresh form */}
          <TeamMemberForm
            key={member?.id ?? "new"}
            member={member}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {member ? (
        <DeleteTeamMemberDialog
          member={member}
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
