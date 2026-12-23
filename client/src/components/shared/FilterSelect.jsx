import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// A filter or an order with one choice. The button reads "Status: Active". isActive: it differs from the default.
// size: "default" next to the actions of a page
export function FilterSelect({ label, value, options, onChange, onOpenChange, disabled = false, isActive = false, size = "sm" }) {
  return (
    <Select value={value} onValueChange={onChange} onOpenChange={onOpenChange} disabled={disabled}>
      <SelectTrigger
        size={size}
        aria-label={label}
        className={cn("raised-button raised-button-quiet max-w-60 min-w-32 border-transparent", isActive && "border-primary bg-secondary bg-none text-secondary-foreground")}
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
