import {
  LEAD_IMPORT_FIELD_LABELS,
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_NOT_MAPPED as NOT_MAPPED,
} from "@/constants/leads/leadImport";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Pick which file column feeds each lead field (auto-matched first)
export function LeadImportMappingStep({ headers, mapping, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Check which column of the file fills which field. A name and a phone number or email are needed. The assignment rules pick the owner.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {LEAD_IMPORT_FIELDS.map((field) => (
          <label key={field} className="block text-xs font-semibold text-muted-foreground">
            {LEAD_IMPORT_FIELD_LABELS[field]}
            <Select
              value={mapping[field] === null ? NOT_MAPPED : String(mapping[field])}
              onValueChange={(value) => onChange(field, value === NOT_MAPPED ? null : Number(value))}
            >
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NOT_MAPPED}>Not in the file</SelectItem>
                {headers.map((header, index) => (
                  <SelectItem key={`${header}-${index}`} value={String(index)}>
                    {header || `Column ${index + 1}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        ))}
      </div>
    </div>
  );
}
