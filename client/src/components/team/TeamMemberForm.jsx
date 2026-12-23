import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TeamMemberFormFields } from "@/components/team/TeamMemberFormFields";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { DEFAULT_TEAM_MEMBER_ROLE } from "@/constants/team/teamMemberRoles";
import { createTeamMember, updateTeamMember } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside TeamMemberFormDialog. member: null adds a new one
export function TeamMemberForm({ member, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    memberName: member?.member_name ?? "",
    email: member?.email ?? "",
    mobileNumber: member?.mobile_number ?? "",
    teamRole: member?.team_role ?? DEFAULT_TEAM_MEMBER_ROLE,
    onLeave: member?.on_leave ?? false,
  });
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the team member, or add a new one. The server trims and checks the values
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = {
        member_name: form.memberName,
        email: form.email,
        mobile_number: form.mobileNumber,
        team_role: form.teamRole,
        on_leave: form.onLeave,
      };
      return member ? updateTeamMember(member.id, data) : createTeamMember(data);
    },
    onSuccess: (saved) => {
      showToast("success", `"${saved.member_name}" ${member ? "updated" : "added"} successfully.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const isFilledIn = form.memberName.trim() && form.email.trim();

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{member ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
        <DialogDescription>
          Enter name, email, mobile number, and role. Name and email are
          required.
        </DialogDescription>
      </DialogHeader>

      <TeamMemberFormFields values={form} onFieldChange={changeField} disabled={isSaving} />

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        {member ? (
          <Button variant="destructive-outline" onClick={onDelete} className="mr-auto" disabled={isSaving}>
            Remove Team Member
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={!isFilledIn || isSaving} className="rounded-full">
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : member ? "Save Changes" : "Add Team Member"}
        </Button>
      </DialogFooter>
    </>
  );
}
