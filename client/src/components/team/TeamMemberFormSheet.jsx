import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { FormSheet } from "@/components/shared/FormSheet";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import {
  DEFAULT_TEAM_MEMBER_ROLE,
  TEAM_MEMBER_ROLE_HINTS,
  TEAM_MEMBER_ROLE_LABELS,
  TEAM_MEMBER_ROLES,
} from "@/constants/team/teamMemberRoles";
import { createTeamMember, updateTeamMember } from "@/services/team/teamMembersService";
import { showToast } from "@/utils/shared/showToast";

const LABEL_CLASS = "block space-y-2 text-xs font-semibold text-muted-foreground";
const ROLE_OPTIONS = TEAM_MEMBER_ROLES.map((role) => ({ value: role, label: TEAM_MEMBER_ROLE_LABELS[role] }));

// Adds or edits a team member. member: null adds a new one
export function TeamMemberFormSheet({ member, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState({
    member_name: member?.member_name ?? "",
    email: member?.email ?? "",
    mobile_number: member?.mobile_number ?? "",
    team_role: member?.team_role ?? DEFAULT_TEAM_MEMBER_ROLE,
    on_leave: member?.on_leave ?? false,
  });
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the team member, or add a new one. The server trims and checks the values
  const saveMutation = useMutation({
    mutationFn: () => (member ? updateTeamMember(member.id, form) : createTeamMember(form)),
    onSuccess: (saved) => {
      showToast("success", `"${saved.member_name}" ${member ? "saved" : "added"}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      // Clients show the name of their account owner
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  // What every text field has in common
  const fieldProps = (field) => ({
    value: form[field],
    onChange: (event) => changeField(field, event.target.value),
    disabled: isSaving,
  });

  return (
    <FormSheet
      title={member ? "Edit team member" : "Add team member"}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={Boolean(form.member_name.trim() && form.email.trim())}
      saveLabel={member ? "Save team member" : "Add team member"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <label className={LABEL_CLASS}>
        <span>Name *</span>
        <Input {...fieldProps("member_name")} placeholder="e.g. Jane Smith" required />
      </label>
      <label className={LABEL_CLASS}>
        <span>Email *</span>
        <Input {...fieldProps("email")} type="email" placeholder="e.g. jane@agency.com" required />
        <span className="block font-normal">They sign in with this email. There is no invite: tell them to sign up.</span>
      </label>
      <label className={LABEL_CLASS}>
        <span>Mobile number</span>
        <Input {...fieldProps("mobile_number")} type="tel" placeholder="e.g. 98765 43210" />
      </label>

      <div className={`${LABEL_CLASS} border-t pt-5`}>
        <label htmlFor="team-role">Role</label>
        <ComboBox
          id="team-role"
          value={form.team_role}
          onChange={(role) => role && changeField("team_role", role)}
          options={ROLE_OPTIONS}
          disabled={isSaving}
          listTitle="Select role"
        />
        <p className="font-normal">{TEAM_MEMBER_ROLE_HINTS[form.team_role]}</p>
      </div>

      {member ? (
        <label className="flex items-start justify-between gap-4 border-t pt-5">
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
  );
}
