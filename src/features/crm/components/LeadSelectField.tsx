import type { LeadSelectFieldProps } from "@/features/crm/types/formComponents";
import { ComboBox } from "@/shared/components/ComboBox";

/** Label + searchable dropdown used across the composer forms. */
export function LeadSelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  disabled = false,
}: LeadSelectFieldProps) {
  return (
    <div className="block text-xs font-semibold text-muted-foreground">
      <span>{label}</span>
      <div className="mt-2">
        <ComboBox
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          listTitle={label}
          disabled={disabled}
          openDownward
        />
      </div>
    </div>
  );
}
