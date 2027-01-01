import { PROMISED_POST_TYPES } from "@/constants/projects/promisedPosts";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";

// How many posts of each type a social media project promises for one month
export function PromisedPostsFields({ form, onChange, disabled }) {
  return (
    <div className="grid grid-cols-3 gap-section">
      {PROMISED_POST_TYPES.map(({ field, label }) => (
        <label key={field} className={FIELD_LABEL_CLASS}>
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
