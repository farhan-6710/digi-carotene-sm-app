import { FOLLOW_UP_QUICK_PICKS } from "@/features/crm/constants/leadFollowUpPicks";
import type { LeadFollowUpPickerProps } from "@/features/crm/types/formComponents";
import {
  fromPickerValue,
  quickPickValue,
  toPickerValue,
} from "@/features/crm/utils/leadFollowUpPickUtils";
import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";

/** Next follow-up: quick date picks, then any date and time (IST), and an optional note. */
export function LeadFollowUpPicker({
  label = "Next follow-up *",
  value,
  onChange,
  note = "",
  onNoteChange,
  disabled = false,
}: LeadFollowUpPickerProps) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-2">
        {FOLLOW_UP_QUICK_PICKS.map((pick) => (
          <Button
            key={pick.id}
            type="button"
            size="sm"
            variant={value?.date === quickPickValue(pick.id).date ? "secondary" : "outline"}
            className="rounded-full"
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
          Follow-up note (optional)
          <textarea
            value={note}
            onChange={(event) => onNoteChange(event.target.value)}
            placeholder="What to talk about next time"
            className={formFieldClassName}
            rows={2}
            disabled={disabled}
          />
        </label>
      ) : null}
    </div>
  );
}
