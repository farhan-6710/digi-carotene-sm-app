import { ComboBox } from "@/components/shared/ComboBox";

// A picker with a label and a fixed list of options
export function GrowthStaticComboBox({
  label,
  value,
  options,
  onChange,
  placeholder = "Select option",
}) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      {label}
      <div className="mt-2">
        <ComboBox
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          listTitle={label}
          mode="value"
        />
      </div>
    </label>
  );
}
