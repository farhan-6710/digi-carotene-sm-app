import {
  fromPickerValue,
  quickPickValue,
  toPickerValue,
} from "@/utils/leads/leadFollowUpDates";
import { DateTimePicker } from "@/components/shared/DateTimePicker";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { Button } from "@/components/ui/button";

const QUICK_PICKS = [
  { id: "tomorrow", label: "Tomorrow" },
  { id: "in_3_days", label: "In 3 days" },
  { id: "next_monday", label: "Next Monday" },
];

// Next follow-up: quick date picks, then any date and time (IST), and an optional note
export function LeadFollowUpPicker({
  value,
  onChange,
  note = "",
  onNoteChange,
  disabled = false,
}) {
  return (
    <div className="space-y-section">
      <div className="space-y-2">
        <span className={FIELD_LABEL_CLASS}>Next follow-up *</span>
        <div className="flex flex-wrap gap-controls max-sm:*:grow">
          {QUICK_PICKS.map((pick) => (
            <Button
              key={pick.id}
              type="button"
              size="sm"
              variant={value?.date === quickPickValue(pick.id).date ? "primary" : "outline"}
              disabled={disabled}
              onClick={() => onChange(quickPickValue(pick.id, value?.time || undefined))}
            >
              {pick.label}
            </Button>
          ))}
        </div>
      </div>
      <DateTimePicker
        label="Date & time (IST)"
        value={toPickerValue(value)}
        onChange={(next) => onChange(fromPickerValue(next))}
        required
        disabled={disabled}
      />
      {onNoteChange ? (
        <label className={FIELD_LABEL_CLASS}>
          Follow-up note
          <textarea
            value={note}
            onChange={(event) => onNoteChange(event.target.value)}
            placeholder="Ask about the price list"
            className={formFieldClassName}
            rows={2}
            disabled={disabled}
          />
        </label>
      ) : null}
    </div>
  );
}
