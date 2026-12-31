import { ComboBox } from "@/components/shared/ComboBox";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// Label + searchable dropdown used across the composer forms. isLoading: its options are still on their way
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select",
  disabled = false,
  isLoading = false,
}) {
  return (
    <div className={FIELD_LABEL_CLASS}>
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
