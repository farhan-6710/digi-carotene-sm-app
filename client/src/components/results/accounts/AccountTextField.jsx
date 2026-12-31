import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// A text field of the account forms, with a line that says where to find the value
export function AccountTextField({ label, hint, value, onChange, placeholder, disabled }) {
  return (
    <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
      <span>{label} *</span>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required
      />
      {hint ? <span className="block font-normal">{hint}</span> : null}
    </label>
  );
}
