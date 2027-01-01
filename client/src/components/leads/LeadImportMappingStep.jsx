import {
  LEAD_IMPORT_FIELD_LABELS,
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_NOT_MAPPED as NOT_MAPPED,
} from "@/constants/leads/leadImport";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// The columns of the file, to pick the one for a field. column: its place in the file, or null for none
function FileColumnSelect({ headers, column, onChange }) {
  return (
    <Select
      value={column === null ? NOT_MAPPED : String(column)}
      onValueChange={(value) => onChange(value === NOT_MAPPED ? null : Number(value))}
    >
      <SelectTrigger className="mt-2 w-full">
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
  );
}

// Pick which file column feeds each lead field (auto-matched first). mapping: the column of each field
export function LeadImportMappingStep({ headers, mapping, onChange }) {
  return (
    <div className="space-y-section">
      <p className="text-sm text-muted-foreground">
        Check which column of the file fills which field. A name and a phone number or email are needed. The assignment rules pick the owner.
      </p>
      <div className="grid gap-section sm:grid-cols-2">
        {LEAD_IMPORT_FIELDS.map((field) => (
          <label key={field} className={FIELD_LABEL_CLASS}>
            {LEAD_IMPORT_FIELD_LABELS[field]}
            <FileColumnSelect
              headers={headers}
              column={mapping[field]}
              onChange={(column) => onChange({ ...mapping, [field]: column })}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
