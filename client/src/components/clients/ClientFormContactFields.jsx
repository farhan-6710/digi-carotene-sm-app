import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// The first fields of the client form: name and website, who to call, and the email for the portal
export function ClientFormContactFields({ values, onFieldChange, disabled }) {
  // What every text field has in common
  const fieldProps = (field) => ({
    value: values[field],
    onChange: (event) => onFieldChange(field, event.target.value),
    disabled,
  });

  return (
    <>
      <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
        <span>Client name *</span>
        <Input {...fieldProps("clientName")} placeholder="e.g. Bloom Skincare" required />
      </label>
      <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
        <span>Website</span>
        <Input {...fieldProps("websiteName")} placeholder="e.g. bloomskincare.com" />
      </label>

      <section className="@container space-y-section border-t pt-section">
        <h3 className="section-title">Contact</h3>
        <div className="grid gap-section @sm:grid-cols-2">
          <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
            <span>Contact person</span>
            <Input {...fieldProps("primaryContactName")} placeholder="e.g. Jane Doe" />
          </label>
          <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
            <span>Mobile number</span>
            <Input {...fieldProps("mobileNumber")} type="tel" placeholder="e.g. 98765 43210" />
          </label>
          <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
            <span>Second contact person</span>
            <Input {...fieldProps("secondaryContactName")} placeholder="e.g. John Smith" />
          </label>
          <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
            <span>Second mobile number</span>
            <Input {...fieldProps("secondaryMobileNumber")} type="tel" placeholder="e.g. 91234 56789" />
          </label>
        </div>
      </section>

      <section className="space-y-section border-t pt-section">
        <h3 className="section-title">Client portal</h3>
        <label className={`${FIELD_LABEL_CLASS} space-y-2`}>
          <span>Portal email</span>
          <Input
            {...fieldProps("email")}
            type="email"
            placeholder="e.g. contact@brand.com"
            aria-describedby="portal-email-hint"
          />
          <span id="portal-email-hint" className="block font-normal">
            The client signs in with this email and sees their own work. Without it they can’t open the portal.
          </span>
        </label>
      </section>
    </>
  );
}
