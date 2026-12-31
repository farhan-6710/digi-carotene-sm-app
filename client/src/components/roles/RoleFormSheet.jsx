import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { RoleScreenFields } from "@/components/roles/RoleScreenFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SCREENS } from "@/constants/roles/roleScreens";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createRole, updateRole } from "@/services/roles/rolesService";
import { allowAllScreens, cleanPermissions } from "@/utils/roles/rolePermissions";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a role: its name, and what it may do on each screen. role: null adds a new one, with everything on
export function RoleFormSheet({ role, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => ({
    name: role?.name ?? "",
    permissions: role ? cleanPermissions(role.permissions) : allowAllScreens(),
  }));
  const [form, setForm] = useState(savedForm);
  const opensNothing = Object.keys(form.permissions).length === 0;

  const changePermissions = (permissions) => setForm({ ...form, permissions: cleanPermissions(permissions) });

  // Save the role using the roles API. Team members carry the name of their role
  const saveMutation = useMutation({
    mutationFn: () => (role ? updateRole(role.id, form) : createRole(form)),
    onSuccess: (saved) => {
      showToast("success", `"${saved.name}" ${role ? "saved" : "added"}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBERS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <FormSheet
      title={role ? "Edit role" : "Add role"}
      description={
        role
          ? "A change applies at once to everyone with this role."
          : "A new role starts with everything on. Turn off what it should not see."
      }
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={Boolean(form.name.trim())}
      saveLabel={role ? "Save role" : "Add role"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
        <span>Role name *</span>
        <Input
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          placeholder="e.g. Content writer"
          disabled={isSaving}
          required
        />
      </label>

      <fieldset disabled={isSaving} className="border-t pt-5">
        <legend className="sr-only">Permissions</legend>
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-semibold" aria-hidden="true">Permissions</h3>
          <Button
            type="button"
            variant="link"
            size="inline"
            onClick={() => changePermissions(opensNothing ? allowAllScreens() : {})}
          >
            {opensNothing ? "Turn all on" : "Turn all off"}
          </Button>
        </div>
        {opensNothing ? (
          <p className="mt-2 text-attention-text">
            This role opens nothing. People with it see only their account, notifications, to-dos and general settings.
          </p>
        ) : null}

        <ul className="mt-2 divide-y">
          {SCREENS.map((screen) => (
            <RoleScreenFields
              key={screen.id}
              screen={screen}
              allowed={form.permissions[screen.id]}
              onChange={(allowed) => changePermissions({ ...form.permissions, [screen.id]: allowed })}
            />
          ))}
        </ul>
      </fieldset>
    </FormSheet>
  );
}
