import { FILTER_TRIGGER_CLASS } from "@/constants/shared/filterControls";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// One-choice filter or sort (shadcn Select, compact). The first option is usually the "all" placeholder.
export function FilterSelect({ label, value, options, optionLabel, onChange, onOpenChange, disabled = false, isActive = false }) {
  return (
    <Select value={value} onValueChange={onChange} onOpenChange={onOpenChange} disabled={disabled}>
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
