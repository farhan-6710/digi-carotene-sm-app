import { ComboBox } from "@/components/shared/ComboBox";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchRoles } from "@/services/roles/rolesService";
import { describeRole } from "@/utils/roles/rolePermissions";

// The role of a team member, with what it opens below it
export function TeamMemberRoleField({ value, onChange, disabled }) {
  // Fetch the roles using the roles API
  const roles = usePickerOptions(QUERY_KEYS.ROLES, fetchRoles);
  const chosenRole = roles.items.find((role) => role.id === value);

  return (
    <div className="space-y-2 border-t pt-section text-xs text-muted-foreground">
      <label htmlFor="team-role" className="block font-semibold">Role *</label>
      <ComboBox
        id="team-role"
        value={value}
        onChange={(roleId) => roleId && onChange(roleId)}
        options={roles.items.map((role) => ({ value: role.id, label: role.name }))}
        isLoading={roles.isLoading}
        emptyMessage={roles.isLoadingError ? "The roles could not be loaded." : undefined}
        onOpenChange={roles.onOpenChange}
        disabled={disabled}
        placeholder={roles.isLoading ? "Loading the roles..." : "Choose a role"}
        listTitle="Select role"
      />
      <p>{chosenRole ? describeRole(chosenRole) : "The role decides what they may see and do."}</p>
    </div>
  );
}
