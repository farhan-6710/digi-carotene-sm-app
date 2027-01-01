import { useId } from "react";

import { ChoiceButton } from "@/components/shared/ChoiceButton";
import { LEAD_OUTCOME_LABELS, LEAD_OUTCOMES } from "@/constants/leads/leadActivities";

// How a call went: Connected · No answer · Busy/Call back · Wrong number · Not interested
export function LeadOutcomePicker({ value, onChange, disabled = false }) {
  const indicatorId = useId();

  return (
    <div role="radiogroup" aria-label="Outcome" className="grid grid-cols-2 gap-controls max-sm:[&>:last-child]:col-span-2 sm:flex sm:flex-wrap">
      {LEAD_OUTCOMES.map((outcome) => (
        <ChoiceButton
          key={outcome}
          role="radio"
          aria-checked={value === outcome}
          isChosen={value === outcome}
          indicatorId={indicatorId}
          disabled={disabled}
          onClick={() => onChange(outcome)}
        >
          {LEAD_OUTCOME_LABELS[outcome]}
        </ChoiceButton>
      ))}
    </div>
  );
}
