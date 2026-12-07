import { LeadConvertMemberSelect } from "@/features/crm/components/LeadConvertMemberSelect";
import { LeadConvertProjectFields } from "@/features/crm/components/LeadConvertProjectFields";
import type { LeadConvertFieldsProps } from "@/features/crm/types/dialogComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Checkbox } from "@/shared/ui/checkbox";

const TEXT_FIELDS = [
  { field: "name", label: "Client name" },
  { field: "email", label: "Email" },
  { field: "retainer", label: "Retainer (₹ / month)" },
] as const;

export function LeadConvertFields({ values, onFieldChange, memberOptions }: LeadConvertFieldsProps) {
  return (
    <>
      {TEXT_FIELDS.map(({ field, label }) => (
        <label key={field} className="block text-xs font-semibold text-muted-foreground">
          {label}
          <input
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
