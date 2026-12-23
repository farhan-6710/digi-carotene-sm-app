import { formFieldClassName } from "@/constants/shared/formStyles";
import { TeamMemberRoleSelect } from "@/components/team/TeamMemberRoleSelect";
import { Switch } from "@/components/ui/switch";

// Name, email, phone, role and leave of the team member form
export function TeamMemberFormFields({ values, onFieldChange, disabled }) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
      <label className="block text-xs font-semibold text-muted-foreground">
        Name
        <input
          value={values.memberName}
          onChange={(event) => onFieldChange("memberName", event.target.value)}
          placeholder="e.g. Jane Smith"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Email
        <input
          type="email"
          value={values.email}
          onChange={(event) => onFieldChange("email", event.target.value)}
          placeholder="e.g. jane@agency.com"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Mobile number
        <input
          value={values.mobileNumber}
          onChange={(event) => onFieldChange("mobileNumber", event.target.value)}
          placeholder="e.g. 98765 43210"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        Team member role
        <div className="mt-2">
          <TeamMemberRoleSelect
            value={values.teamRole}
            onChange={(teamRole) => onFieldChange("teamRole", teamRole)}
            disabled={disabled}
          />
        </div>
      </label>

      <label className="flex items-start justify-between gap-4 rounded-lg border border-border px-3 py-3">
        <span className="space-y-1">
          <span className="block text-sm font-medium">On leave</span>
          <span className="block text-xs text-muted-foreground">
            Round-robin lead assignment skips members on leave.
          </span>
        </span>
        <Switch
          checked={values.onLeave}
          onCheckedChange={(onLeave) => onFieldChange("onLeave", onLeave)}
          disabled={disabled}
          aria-label="On leave"
        />
      </label>
    </div>
  );
}
