import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";

// The notes of a shoot
export function ShootNotesField({ value, onChange, disabled }) {
  return (
    <label className={FIELD_LABEL_CLASS}>
      Notes
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Location, products to shoot, people involved..."
        className={formFieldClassName}
        rows={3}
        disabled={disabled}
      />
    </label>
  );
}
