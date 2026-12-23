import { formFieldClassName } from "@/constants/shared/formStyles";

const socialFields = [
  { field: "facebook", label: "Facebook URL", placeholder: "e.g. facebook.com/brand" },
  { field: "instagram", label: "Instagram URL", placeholder: "e.g. instagram.com/brand" },
  { field: "linkedin", label: "LinkedIn URL", placeholder: "e.g. linkedin.com/company/brand" },
  { field: "youtube", label: "YouTube URL", placeholder: "e.g. youtube.com/@brand" },
  { field: "google", label: "Google URL", placeholder: "e.g. business.google.com/brand" },
];

// The addresses of the social accounts
export function ProjectSocialFields({
  values,
  onFieldChange,
  disabled,
}) {
  return (
    <div className="border-t border-border/60 pt-4">
      <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Social Profiles
      </span>
      <div className="grid gap-4 sm:grid-cols-2">
        {socialFields.map(({ field, label, placeholder }) => (
          <label
            key={field}
            className="block text-xs font-semibold text-muted-foreground"
          >
            {label}
            <input
              value={values[field]}
              onChange={(event) => onFieldChange(field, event.target.value)}
              placeholder={placeholder}
              className={formFieldClassName}
              disabled={disabled}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
