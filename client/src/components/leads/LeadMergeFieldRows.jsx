import { LEAD_MERGE_FIELD_LABELS, LEAD_MERGE_FIELDS } from "@/constants/crm/leadMergeFields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// On a phone a long value takes more lines, so it can be compared
const VALUE_CLASS =
  "w-full text-left max-sm:min-h-10 max-sm:py-1.5 max-sm:[overflow-wrap:anywhere] max-sm:whitespace-normal max-sm:data-[size=default]:h-auto max-sm:*:data-[slot=select-value]:line-clamp-none sm:w-64";

// For every field: which of the two values stays. picked: { phone: "other" } takes the phone of the other lead
export function LeadMergeFieldRows({ lead, other, picked, onPick }) {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold">Which values stay?</h3>
      {LEAD_MERGE_FIELDS.map((field) => (
        <div key={field} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="text-xs text-muted-foreground">{LEAD_MERGE_FIELD_LABELS[field]}</span>
          <Select value={picked[field] ?? "keep"} onValueChange={(value) => onPick(field, value)}>
            <SelectTrigger className={VALUE_CLASS} aria-label={`${LEAD_MERGE_FIELD_LABELS[field]} that stays`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="keep">{lead[field] || "Empty (this lead)"}</SelectItem>
              <SelectItem value="other">{other[field] || "Empty (other lead)"}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}
