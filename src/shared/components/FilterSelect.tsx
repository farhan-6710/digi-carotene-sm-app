import { FILTER_TRIGGER_CLASS } from "@/shared/constants/filterControls";
import { cn } from "@/shared/lib/utils";
import type { FilterSelectProps } from "@/shared/types/filterControls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** One-choice filter or sort (shadcn Select, compact). The first option is usually the "all" placeholder. */
export function FilterSelect<T extends string>({ label, value, options, optionLabel, onChange, disabled = false, isActive = false }: FilterSelectProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
      <SelectTrigger className={cn(FILTER_TRIGGER_CLASS, "md:max-w-60", isActive && "border-primary bg-primary/10 text-primary")} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {optionLabel(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
