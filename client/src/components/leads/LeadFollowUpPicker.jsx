import { FOLLOW_UP_QUICK_PICKS } from "@/constants/crm/leadFollowUpPicks";
import {
  fromPickerValue,
  quickPickValue,
  toPickerValue,
} from "@/utils/crm/leadFollowUpPickUtils";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { Button } from "@/components/ui/button";

// Next follow-up: quick date picks, then any date and time (IST), and an optional note
export function LeadFollowUpPicker({
  value,
  onChange,
  note = "",
  onNoteChange,
  disabled = false,
}) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-muted-foreground">When do you talk again? *</span>
      <div className="flex flex-wrap gap-2 max-sm:*:grow">
        {FOLLOW_UP_QUICK_PICKS.map((pick) => (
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
      <PostDateTimePicker
        label="Date & time (IST)"
        value={toPickerValue(value)}
        onChange={(next) => onChange(fromPickerValue(next))}
        required
        disabled={disabled}
      />
      {onNoteChange ? (
        <label className="block text-xs font-semibold text-muted-foreground">
          What to talk about then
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
