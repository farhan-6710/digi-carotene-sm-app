import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// A filter or an order with one choice. The button reads "Status: Active". isActive: it differs from the default
export function FilterSelect({ label, value, options, onChange, onOpenChange, disabled = false, isActive = false }) {
  return (
    <Select value={value} onValueChange={onChange} onOpenChange={onOpenChange} disabled={disabled}>
      <SelectTrigger
        size="sm"
        aria-label={label}
        className={cn("max-w-60 min-w-32", isActive && "border-primary bg-secondary text-secondary-foreground")}
      >
        <span className="min-w-0 truncate">
          {label}: <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
