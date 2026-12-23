import { COMMITMENT_TYPES } from "@/constants/projects/projectCommitments";
import { formFieldClassName } from "@/constants/shared/formStyles";

// How many posts of each type a social media project promises for one month
export function CommitmentFields({ form, onChange, disabled }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {COMMITMENT_TYPES.map(({ field, label }) => (
        <label key={field} className="block text-xs font-semibold text-muted-foreground">
          {label}
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={form[field]}
            onChange={(event) => onChange({ ...form, [field]: event.target.value })}
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
      ))}
    </div>
  );
}
