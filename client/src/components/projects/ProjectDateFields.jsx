import { DatePicker } from "@/components/shared/DatePicker";

// The start and end date in a project form
export function ProjectDateFields({
  startDate,
  etaDate,
  onChange,
  disabled,
}) {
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
