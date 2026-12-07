import {
  LEAD_IMPORT_FIELD_LABELS,
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_NOT_MAPPED as NOT_MAPPED,
} from "@/features/crm/constants/leadImport";
import type { LeadImportMappingStepProps } from "@/features/crm/types/boardImportComponents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Pick which file column feeds each lead field (auto-matched first). */
export function LeadImportMappingStep({ headers, mapping, onChange }: LeadImportMappingStepProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        We matched what we could. Name and either Phone or Email are required. Owner is set by your assignment rules.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {LEAD_IMPORT_FIELDS.map((field) => (
          <label key={field} className="block text-xs font-semibold text-muted-foreground">
            {LEAD_IMPORT_FIELD_LABELS[field]}
            <Select
              value={mapping[field] === null ? NOT_MAPPED : String(mapping[field])}
              onValueChange={(value) => onChange(field, value === NOT_MAPPED ? null : Number(value))}
            >
              <SelectTrigger className="mt-1.5 h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[90]">
                <SelectItem value={NOT_MAPPED}>— Not mapped —</SelectItem>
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
