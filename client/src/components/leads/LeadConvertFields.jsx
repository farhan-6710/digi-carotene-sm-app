import { LeadConvertMemberSelect } from "@/components/leads/LeadConvertMemberSelect";
import { LeadConvertProjectFields } from "@/components/leads/LeadConvertProjectFields";
import { CONVERT_TEXT_FIELDS } from "@/constants/crm/leadConvert";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

// The fields of the Convert to client dialog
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
            className={cn(formFieldClassName, "mt-2")}
          />
        </label>
      ))}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={values.makeProject} onCheckedChange={(checked) => onFieldChange("makeProject", checked === true)} />
        Create first project
      </label>
      {values.makeProject ? (
        <LeadConvertProjectFields values={values} onFieldChange={onFieldChange} memberOptions={memberOptions} />
      ) : null}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={values.invite} onCheckedChange={(checked) => onFieldChange("invite", checked === true)} />
        Invite to client portal
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        Account owner
        <LeadConvertMemberSelect
          value={values.ownerId}
          onChange={(ownerId) => onFieldChange("ownerId", ownerId)}
          ariaLabel="Account owner"
          noneLabel="Unassigned"
          memberOptions={memberOptions}
          className="mt-2 h-9 w-full"
        />
      </label>
    </>
  );
}
