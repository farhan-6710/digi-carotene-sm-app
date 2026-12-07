import type { ProjectDateFieldsProps } from "@/features/sm-projects/types/projectFormFields";
import { DatePicker } from "@/shared/components/DatePicker";

export function ProjectDateFields({
  startDate,
  etaDate,
  onChange,
  disabled,
}: ProjectDateFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DatePicker
        label="Start date"
        value={startDate}
        onChange={(dateStr) => onChange("startDate", dateStr)}
        clearable
        onClear={() => onChange("startDate", "")}
        disabled={disabled}
        placeholder="Select start date"
      />
      <DatePicker
        label="ETA date"
        value={etaDate}
        onChange={(dateStr) => onChange("etaDate", dateStr)}
        clearable
        onClear={() => onChange("etaDate", "")}
        disabled={disabled}
        placeholder="Select ETA date"
      />
    </div>
  );
}
