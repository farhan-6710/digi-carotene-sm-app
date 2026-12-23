import { formFieldClassName } from "@/constants/shared/formStyles";

const SOCIAL_FIELDS = [
  { field: "facebook", label: "Facebook", placeholder: "facebook.com/brand" },
  { field: "instagram", label: "Instagram", placeholder: "instagram.com/brand" },
  { field: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/company/brand" },
  { field: "youtube", label: "YouTube", placeholder: "youtube.com/@brand" },
  { field: "google", label: "Google", placeholder: "business.google.com/brand" },
];

// The addresses of the social profiles
export function ProjectSocialFields({ form, onChange, disabled }) {
  return SOCIAL_FIELDS.map(({ field, label, placeholder }) => (
    <label key={field} className="block text-xs font-semibold text-muted-foreground">
      {label}
      <input
        value={form[field]}
        onChange={(event) => onChange({ ...form, [field]: event.target.value })}
        placeholder={placeholder}
        className={formFieldClassName}
        disabled={disabled}
      />
    </label>
  ));
}
