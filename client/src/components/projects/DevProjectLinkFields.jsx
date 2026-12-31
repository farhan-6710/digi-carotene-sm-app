import { DEV_PROJECT_LINK_FIELDS } from "@/constants/projects/devProjectLinkFields";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";

// The live site, staging and repository in the form of a development project
export function DevProjectLinkFields({ form, onChange, disabled }) {
  return DEV_PROJECT_LINK_FIELDS.map(({ field, label, placeholder }) => (
    <label key={field} className={FIELD_LABEL_CLASS}>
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
