import { LEAD_MERGE_FIELD_LABELS, LEAD_MERGE_FIELDS } from "@/features/crm/constants/leadMergeFields";
import type { LeadMergeFieldRowsProps } from "@/features/crm/types/dialogComponents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** One "keep this / take the other" picker per mergeable field. */
export function LeadMergeFieldRows({ lead, other, picked, onPick }: LeadMergeFieldRowsProps) {
  return LEAD_MERGE_FIELDS.map((field) => (
    <label key={field} className="flex items-center justify-between gap-3 text-sm">
      <span>{LEAD_MERGE_FIELD_LABELS[field]}</span>
      <Select value={picked[field] ?? "keep"} onValueChange={(value) => onPick(field, value)}>
        <SelectTrigger className="h-9 w-56" aria-label={`Keep ${LEAD_MERGE_FIELD_LABELS[field]} from`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[90]">
          <SelectItem value="keep">{lead[field] || "Keep current (empty)"}</SelectItem>
          <SelectItem value="other">{other[field] || "Other is empty"}</SelectItem>
        </SelectContent>
      </Select>
    </label>
  ));
}
