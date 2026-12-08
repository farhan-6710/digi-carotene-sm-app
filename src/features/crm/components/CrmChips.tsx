import type { CrmChipsProps } from "@/features/crm/types/summaryComponents";
import { cn } from "@/shared/lib/utils";

/** Single-choice chip row (status, scope, period). */
export function CrmChips<T extends string>({ label, options, value, onChange }: CrmChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-9 cursor-pointer rounded-xl border px-3 text-sm font-medium transition-colors",
            value === option.value
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
