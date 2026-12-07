import { ComboBox } from "@/shared/components/ComboBox";
import type { ActiveStatusFilterProps } from "@/shared/types/sharedComponents";

export function ActiveStatusFilter({
  value,
  onChange,
  options,
  disabled = false,
  placeholder = "Filter by status",
}: ActiveStatusFilterProps) {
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
