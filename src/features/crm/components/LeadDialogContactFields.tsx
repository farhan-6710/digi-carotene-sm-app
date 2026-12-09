import { LeadDuplicateWarning } from "@/features/crm/components/LeadDuplicateWarning";
import { LeadPhoneInput } from "@/features/crm/components/LeadPhoneInput";
import type { LeadDialogFieldsProps } from "@/features/crm/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";

/** Name · Company · Phone · Email (+ duplicate warning) · Website. */
export function LeadDialogContactFields({
  values,
  onFieldChange,
  duplicates,
  onContactBlur,
  disabled = false,
}: LeadDialogFieldsProps) {
  return (
    <>
      <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
        Name *
        <input
          value={values.name}
          onChange={(event) => onFieldChange("name", event.target.value)}
          placeholder="e.g. Priya Sharma"
          className={formFieldClassName}
          disabled={disabled}
          required
        />
      </label>
      <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
        Company
        <input
          value={values.company}
          onChange={(event) => onFieldChange("company", event.target.value)}
          placeholder="e.g. Sharma Interiors"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <div className="text-xs font-semibold text-muted-foreground sm:col-span-2">
        <label htmlFor="lead-phone">Phone *</label>
        <LeadPhoneInput
          id="lead-phone"
          country={values.phoneCountry}
          phone={values.phone}
          onCountryChange={(country) => onFieldChange("phoneCountry", country)}
          onPhoneChange={(phone) => onFieldChange("phone", phone)}
          onBlur={onContactBlur}
          disabled={disabled}
        />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
        Email
        <input
          type="email"
          value={values.email}
          onChange={(event) => onFieldChange("email", event.target.value)}
          onBlur={onContactBlur}
          placeholder="e.g. priya@sharmainteriors.in"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <p className="-mt-2 text-xs text-muted-foreground sm:col-span-2">
        Add a phone number or an email (at least one).
      </p>
      <div className="sm:col-span-2">
        <LeadDuplicateWarning duplicates={duplicates} />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
        Website
        <input
          type="url"
          inputMode="url"
          value={values.website}
          onChange={(event) => onFieldChange("website", event.target.value)}
          placeholder="e.g. sharmainteriors.in"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
    </>
  );
}
