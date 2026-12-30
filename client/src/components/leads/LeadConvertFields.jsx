import { LeadConvertMemberSelect } from "@/components/leads/LeadConvertMemberSelect";
import { CONVERT_NO_OWNER, CONVERT_PROJECT_TYPES, CONVERT_TEXT_FIELDS } from "@/constants/leads/leadConvert";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// The fields of LeadConvertSheet
export function LeadConvertFields({ values, onFieldChange, memberOptions }) {
  return (
    <>
      {CONVERT_TEXT_FIELDS.map(({ field, label, type }) => (
        <label key={field} className="block text-xs font-semibold text-muted-foreground">
          {label}
          <input
            type={type}
            value={values[field]}
            onChange={(event) => onFieldChange(field, event.target.value)}
            className={formFieldClassName}
          />
        </label>
      ))}
      <label className="flex items-center gap-2">
        <Checkbox checked={values.makeProject} onCheckedChange={(checked) => onFieldChange("makeProject", checked === true)} />
        Create first project
      </label>
      {values.makeProject ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Select value={values.projectType} onValueChange={(value) => onFieldChange("projectType", value)}>
            <SelectTrigger className="w-full" aria-label="Project type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONVERT_PROJECT_TYPES.map((item) => (
                <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <LeadConvertMemberSelect
            value={values.managerId || CONVERT_NO_OWNER}
            onChange={(id) => onFieldChange("managerId", id === CONVERT_NO_OWNER ? "" : id)}
            ariaLabel="Project manager"
            noneLabel="No project manager"
            memberOptions={memberOptions}
            className="w-full"
          />
        </div>
      ) : null}
      <label className="flex items-center gap-2">
        <Checkbox checked={values.invite} onCheckedChange={(checked) => onFieldChange("invite", checked === true)} />
        Invite to portal
        <span className="text-xs text-muted-foreground">They get an email.</span>
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        Account owner
        <LeadConvertMemberSelect
          value={values.ownerId}
          onChange={(ownerId) => onFieldChange("ownerId", ownerId)}
          ariaLabel="Account owner"
          noneLabel="Unassigned"
          memberOptions={memberOptions}
          className="mt-2 w-full"
        />
      </label>
    </>
  );
}
