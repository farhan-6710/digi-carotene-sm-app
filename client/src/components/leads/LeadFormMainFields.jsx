import { LeadDuplicateWarning } from "@/components/leads/LeadDuplicateWarning";
import { LeadPhoneInput } from "@/components/leads/LeadPhoneInput";
import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The fields every lead needs: name, phone or email, source and owner. Says when someone with the same contact is there
export function LeadFormMainFields({ values, onFieldChange, duplicates, onContactBlur, disabled }) {
  const { picklistOptions } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  const { canCrm } = usePermissions();

  return (
    <>
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Name *
        <input
          value={values.name}
          onChange={(event) => onFieldChange("name", event.target.value)}
          placeholder="Priya Sharma"
          className={formFieldClassName}
          disabled={disabled}
          required
        />
      </label>
      <div className="space-y-2">
        <div className={LEAD_FIELD_LABEL_CLASS}>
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
        <p className="text-xs text-muted-foreground">A phone number or an email is enough.</p>
      </div>
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Email
        <input
          type="email"
          value={values.email}
          onChange={(event) => onFieldChange("email", event.target.value)}
          onBlur={onContactBlur}
          placeholder="priya@example.com"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <LeadDuplicateWarning duplicates={duplicates} />
      <LeadSelectField
        label="Where do they come from? *"
        value={values.source}
        onChange={(source) => onFieldChange("source", source)}
        options={picklistOptions("source").map((item) => ({ value: item.key, label: item.label }))}
        disabled={disabled}
      />
      <LeadSelectField
        label="Owner *"
        value={values.ownerId}
        onChange={(ownerId) => onFieldChange("ownerId", ownerId)}
        options={ownerOptions}
        disabled={disabled || !canCrm("reassignLeads")}
      />
    </>
  );
}
