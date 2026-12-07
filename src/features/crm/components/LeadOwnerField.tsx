import { LeadFieldLabel } from "@/features/crm/components/LeadFieldLabel";
import { LEAD_FIELD_SELECT_CLASS, LEAD_UNASSIGNED_VALUE } from "@/features/crm/constants/leadList";
import type { LeadOwnerFieldProps } from "@/features/crm/types/leadDetailComponents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Owner picker; keeps the current owner listed even when they are no longer an option. */
export function LeadOwnerField({ lead, editable, ownerOptions, onOwner }: LeadOwnerFieldProps) {
  const ownerChoices =
    lead.owner_id && !ownerOptions.some((option) => option.value === lead.owner_id)
      ? [{ value: lead.owner_id, label: lead.owner?.member_name ?? "Owner" }, ...ownerOptions]
      : ownerOptions;

  return (
    <div className="space-y-1.5">
      <LeadFieldLabel>Owner</LeadFieldLabel>
      {editable ? (
        <Select
          value={lead.owner_id ?? LEAD_UNASSIGNED_VALUE}
          onValueChange={(ownerId) => {
            if (ownerId !== LEAD_UNASSIGNED_VALUE) onOwner(ownerId);
          }}
        >
          <SelectTrigger className={LEAD_FIELD_SELECT_CLASS} aria-label="Owner">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {lead.owner_id ? null : <SelectItem value={LEAD_UNASSIGNED_VALUE}>Unassigned</SelectItem>}
            {ownerChoices
              .filter((option) => option.value)
              .map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
          </SelectContent>
        </Select>
      ) : (
        <p className="flex h-8 items-center text-sm">{lead.owner?.member_name ?? "Unassigned"}</p>
      )}
    </div>
  );
}
