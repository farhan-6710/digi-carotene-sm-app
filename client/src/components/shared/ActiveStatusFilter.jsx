import { ComboBox } from "@/components/shared/ComboBox";

// All, active or inactive, above a list of clients or projects
export function ActiveStatusFilter({
  value,
  onChange,
  options,
  disabled = false,
  placeholder = "Filter by status",
}) {
  return (
    <div className="w-full sm:w-[220px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next);
          }
        }}
        options={options}
        disabled={disabled}
        placeholder={placeholder}
        listTitle={placeholder}
        mode="value"
      />
    </div>
  );
}
