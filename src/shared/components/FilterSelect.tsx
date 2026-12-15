import { LEAD_FILTER_TRIGGER_CLASS } from "@/features/crm/constants/leadList";
import type { LeadFilterSelectProps } from "@/features/crm/types/listComponents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

export function LeadFilterSelect<T extends string>({ label, value, options, optionLabel, onChange }: LeadFilterSelectProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger className={LEAD_FILTER_TRIGGER_CLASS} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {optionLabel(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
