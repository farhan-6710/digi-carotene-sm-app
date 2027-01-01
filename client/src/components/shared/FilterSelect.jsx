import { FilterField } from "@/components/shared/FilterField";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// A filter or an order with one choice. In the popup of TableFilters its name stands above it. In a toolbar use
// hasNameInside, then the button reads "Status: Active".
// defaultValue: with any other value the filter is on. size: for a toolbar, "default" next to the actions of a page
export function FilterSelect({
  label,
  value,
  options,
  onChange,
  defaultValue,
  onOpenChange,
  disabled = false,
  hasNameInside = false,
  size = "sm",
}) {
  const isOn = defaultValue !== undefined && value !== defaultValue;

  const select = (
    <Select value={value} onValueChange={onChange} onOpenChange={onOpenChange} disabled={disabled}>
      <SelectTrigger
        size={hasNameInside ? size : "default"}
        aria-label={label}
        title={options.find((option) => option.value === value)?.label}
        className={cn(hasNameInside ? "max-w-60 min-w-32" : "w-full min-w-0", isOn && FILTER_ON_CLASS)}
      >
        <span className="min-w-0 truncate">
          {hasNameInside ? `${label}: ` : null}
          <SelectValue />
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

  if (hasNameInside) return select;
  return (
    <FilterField label={label} onClear={isOn && !disabled ? () => onChange(defaultValue) : undefined}>
      {select}
    </FilterField>
  );
}
