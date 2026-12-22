import { useState } from "react";

import { DeleteTeamMemberDialog } from "@/components/team/DeleteTeamMemberDialog";
import { TeamMemberForm } from "@/components/team/TeamMemberForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Adds or edits a team member. member: null adds a new one
export function TeamMemberFormDialog({ member, open, onOpenChange }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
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
        <DeleteTeamMemberDialog member={member} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={close} />
      ) : null}
    </>
  );
}
