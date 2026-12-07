import { DEV_PROJECT_LINK_FIELDS } from "@/features/dev-projects/constants/devProjectLinkFields";
import type { DevProjectLinkFieldsProps } from "@/features/dev-projects/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";

/** Repository, staging and production URL inputs. */
export function DevProjectLinkFields({ values, onFieldChange, disabled }: DevProjectLinkFieldsProps) {
  return (
    <>
      {DEV_PROJECT_LINK_FIELDS.map(({ field, label, placeholder }) => (
        <label key={field} className="block text-xs font-semibold text-muted-foreground">
          {label}
          <input
            value={values[field]}
            onChange={(e) => onFieldChange(field, e.target.value)}
            className={cn(formFieldClassName, "mt-2")}
            placeholder={placeholder}
            disabled={disabled}
          />
        </label>
      ))}
    </>
  );
}
