import { LEAD_OUTCOME_LABELS, LEAD_OUTCOMES } from "@/features/crm/constants/leadOutcomes";
import type { LeadOutcomePickerProps } from "@/features/crm/types/formComponents";
import { cn } from "@/shared/lib/utils";

/** Outcome chips: Connected · No answer · Busy/Call back · Wrong number · Not interested. */
export function LeadOutcomePicker({ value, onChange, disabled = false }: LeadOutcomePickerProps) {
  return (
    <div role="radiogroup" aria-label="Outcome" className="flex flex-wrap gap-2">
      {LEAD_OUTCOMES.map((outcome) => (
        <button
          key={outcome}
          type="button"
          role="radio"
          aria-checked={value === outcome}
          disabled={disabled}
          onClick={() => onChange(outcome)}
          className={cn(
            "min-h-10 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
            value === outcome
              ? "border-primary bg-primary/15 text-primary"
              : "border-border bg-background hover:bg-muted",
          )}
        >
          {LEAD_OUTCOME_LABELS[outcome]}
        </button>
      ))}
    </div>
  );
}
