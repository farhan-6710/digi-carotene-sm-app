import { LEAD_OUTCOME_LABELS, LEAD_OUTCOMES } from "@/constants/leads/leadActivities";
import { cn } from "@/lib/utils";

// Outcome chips: Connected · No answer · Busy/Call back · Wrong number · Not interested
export function LeadOutcomePicker({ value, onChange, disabled = false }) {
  return (
    <div role="radiogroup" aria-label="Outcome" className="grid grid-cols-2 gap-2 max-sm:[&>:last-child]:col-span-2 sm:flex sm:flex-wrap">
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
              ? "border-primary bg-secondary text-secondary-foreground"
              : "border-border bg-background hover:bg-muted",
          )}
        >
          {LEAD_OUTCOME_LABELS[outcome]}
        </button>
      ))}
    </div>
  );
}
