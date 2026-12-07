import { useState } from "react";

import { FOLLOW_UP_QUICK_PICKS } from "@/features/crm/constants/leadFollowUpPicks";
import type { LeadFollowUpPickerProps } from "@/features/crm/types/formComponents";
import { formatIstValue } from "@/features/crm/utils/istDateUtils";
import {
  fromPickerValue,
  quickPickValue,
  toPickerValue,
} from "@/features/crm/utils/leadFollowUpPickUtils";
import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { Button } from "@/shared/ui/button";

/** Next follow-up: Tomorrow 11 AM / In 3 days / Next Monday / Custom (IST). */
export function LeadFollowUpPicker({
  label = "Next follow-up *",
  value,
  onChange,
  disabled = false,
}: LeadFollowUpPickerProps) {
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-2">
        {FOLLOW_UP_QUICK_PICKS.map((pick) => (
          <Button
            key={pick.id}
            type="button"
            size="sm"
            variant={pick.id === "custom" && showCustom ? "secondary" : "outline"}
            className="rounded-full"
            disabled={disabled}
            onClick={() => {
              const next = quickPickValue(pick.id);
              setShowCustom(pick.id === "custom");
              if (next) onChange(next);
            }}
          >
            {pick.label}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {value?.date ? `Due ${formatIstValue(value)} IST` : "No follow-up picked yet."}
      </p>
      {showCustom ? (
        <PostDateTimePicker
          label="Custom date & time (IST)"
          value={toPickerValue(value)}
          onChange={(next) => onChange(fromPickerValue(next))}
          required
          disabled={disabled}
        />
      ) : null}
    </div>
  );
}
