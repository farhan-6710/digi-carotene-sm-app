import { LeadConvertMemberSelect } from "@/components/leads/LeadConvertMemberSelect";
import { LeadConvertProjectFields } from "@/components/leads/LeadConvertProjectFields";
import { CONVERT_TEXT_FIELDS } from "@/constants/leads/leadConvert";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { Checkbox } from "@/components/ui/checkbox";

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
        <LeadConvertProjectFields values={values} onFieldChange={onFieldChange} memberOptions={memberOptions} />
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
