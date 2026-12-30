import { ComboBox } from "@/components/shared/ComboBox";

// Label + searchable dropdown used across the composer forms. isLoading: its options are still on their way
export function LeadSelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  disabled = false,
  isLoading = false,
}) {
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
          isLoading={isLoading}
          openDownward
        />
      </div>
    </div>
  );
}
