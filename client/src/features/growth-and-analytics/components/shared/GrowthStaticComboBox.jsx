import { ComboBox } from "@/shared/components/ComboBox";

export function GrowthStaticComboBox({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Select option",
  disabled = false,
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      {label}
      <div className="mt-2">
        <ComboBox
          id={id}
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          listTitle={label}
          disabled={disabled}
          mode="value"
        />
      </div>
    </label>
  );
}
