import { Input } from "@/components/ui/input";

const LABEL_CLASS = "block space-y-2 text-xs font-semibold text-muted-foreground";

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
      <label className={LABEL_CLASS}>
        <span>Client name *</span>
        <Input {...fieldProps("clientName")} placeholder="e.g. Bloom Skincare" required />
      </label>
      <label className={LABEL_CLASS}>
        <span>Website</span>
        <Input {...fieldProps("websiteName")} placeholder="e.g. bloomskincare.com" />
      </label>

      <section className="@container space-y-4 border-t pt-5">
        <h3 className="font-semibold">Contact</h3>
        <div className="grid gap-4 @sm:grid-cols-2">
          <label className={LABEL_CLASS}>
            <span>Contact person</span>
            <Input {...fieldProps("primaryContactName")} placeholder="e.g. Jane Doe" />
          </label>
          <label className={LABEL_CLASS}>
            <span>Mobile number</span>
            <Input {...fieldProps("mobileNumber")} type="tel" placeholder="e.g. 98765 43210" />
          </label>
          <label className={LABEL_CLASS}>
            <span>Second contact person</span>
            <Input {...fieldProps("secondaryContactName")} placeholder="e.g. John Smith" />
          </label>
          <label className={LABEL_CLASS}>
            <span>Second mobile number</span>
            <Input {...fieldProps("secondaryMobileNumber")} type="tel" placeholder="e.g. 91234 56789" />
          </label>
        </div>
      </section>

      <section className="space-y-4 border-t pt-5">
        <h3 className="font-semibold">Client portal</h3>
        <label className={LABEL_CLASS}>
          <span>Portal email</span>
          <Input
            {...fieldProps("email")}
            type="email"
            placeholder="e.g. contact@brand.com"
            aria-describedby="portal-email-hint"
          />
        </label>
        <p id="portal-email-hint" className="text-xs text-muted-foreground">
          The client signs in with this email and sees their own work. Without it they can’t open the portal.
        </p>
      </section>
    </>
  );
}
