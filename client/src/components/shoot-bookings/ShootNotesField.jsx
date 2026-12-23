import { formFieldClassName } from "@/constants/shared/formStyles";

// The notes of a shoot
export function ShootNotesField({ label, value, onChange, disabled }) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      {label}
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
