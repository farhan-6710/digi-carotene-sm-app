import { DEV_PROJECT_LINK_FIELDS } from "@/constants/projects/devProjectLinkFields";
import { formFieldClassName } from "@/constants/shared/formStyles";

// The live site, staging and repository in the form of a development project
export function DevProjectLinkFields({ form, onChange, disabled }) {
  return DEV_PROJECT_LINK_FIELDS.map(({ field, label, placeholder }) => (
    <label key={field} className="block text-xs font-semibold text-muted-foreground">
      {label}
      <input
        value={form[field]}
        onChange={(event) => onChange({ ...form, [field]: event.target.value })}
        className={formFieldClassName}
        placeholder={placeholder}
        disabled={disabled}
      />
    </label>
  ));
}
