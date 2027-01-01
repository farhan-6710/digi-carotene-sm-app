import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPen } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { FormSheet } from "@/components/shared/FormSheet";
import { TeamMemberRoleField } from "@/components/team/TeamMemberRoleField";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { createTeamMember, updateTeamMember } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a team member. member: null adds a new one. Asks first when an admin gives themself another role
export function TeamMemberFormSheet({ member, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [isAskingOwnRole, setIsAskingOwnRole] = useState(false);
  const [savedForm] = useState({
    member_name: member?.member_name ?? "",
    email: member?.email ?? "",
    mobile_number: member?.mobile_number ?? "",
    role_id: member?.role?.id ?? "",
    on_leave: member?.on_leave ?? false,
  });
  const [form, setForm] = useState(savedForm);
  const isChangingOwnRole = Boolean(member) && member.id === teamMemberId && form.role_id !== savedForm.role_id;
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the team member, or add a new one. The server trims and checks the values
  const saveMutation = useMutation({
    mutationFn: () => (member ? updateTeamMember(member.id, form) : createTeamMember(form)),
    onSuccess: (saved) => {
      showToast("success", `"${saved.member_name}" ${member ? "saved" : "added"}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      // Each role shows how many people have it
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES });
      // What the admin may do themself has changed
      if (isChangingOwnRole) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE });
      onClose();
    },
    onError: (error) => {
      setIsAskingOwnRole(false);
      showToast("error", error.message);
    },
  });
  const isSaving = saveMutation.isPending;

  // What every text field has in common
  const fieldProps = (field) => ({
    value: form[field],
    onChange: (event) => changeField(field, event.target.value),
    disabled: isSaving,
  });

  return (
    <>
      <FormSheet
        title={member ? "Edit team member" : "Add team member"}
        hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
        isSaving={isSaving}
        canSave={Boolean(form.member_name.trim() && form.email.trim() && form.role_id)}
        saveLabel={member ? "Save team member" : "Add team member"}
        onSave={() => (isChangingOwnRole ? setIsAskingOwnRole(true) : saveMutation.mutate())}
        onClose={onClose}
      >
        <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
          <span>Name *</span>
          <Input {...fieldProps("member_name")} placeholder="e.g. Jane Smith" required />
        </label>
        <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
          <span>Email *</span>
          <Input {...fieldProps("email")} type="email" placeholder="e.g. jane@agency.com" required />
          <span className="block font-normal">They sign in with exactly this email. Send the invite from their page.</span>
        </label>
        <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
          <span>Mobile number</span>
          <Input {...fieldProps("mobile_number")} type="tel" placeholder="e.g. 98765 43210" />
        </label>

        <TeamMemberRoleField
          value={form.role_id}
          onChange={(roleId) => changeField("role_id", roleId)}
          disabled={isSaving}
        />

        {member ? (
          <label className="flex items-start justify-between gap-4 border-t pt-section">
            <span>
              <span className="block font-semibold">On leave</span>
              <span className="block text-xs text-muted-foreground">New leads are not given to them automatically.</span>
            </span>
            <Switch
              checked={form.on_leave}
              onCheckedChange={(onLeave) => changeField("on_leave", onLeave)}
              disabled={isSaving}
            />
          </label>
        ) : null}
      </FormSheet>
      <ConfirmationModal
        open={isAskingOwnRole}
        onOpenChange={setIsAskingOwnRole}
        icon={UserPen}
        type="warning"
        title="Change your own role?"
        description="You may lose access at once, also to this page. Then only another admin can give it back."
        confirmLabel="Change my role"
        loading={isSaving}
        onConfirm={() => saveMutation.mutate()}
      />
    </>
  );
}
