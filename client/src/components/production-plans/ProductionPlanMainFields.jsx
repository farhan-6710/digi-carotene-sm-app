import { ClientSelect } from "@/components/clients/ClientSelect";
import { DatePicker } from "@/components/shared/DatePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

const LABEL_CLASS = "block text-xs font-semibold text-muted-foreground";

// The client, name, shoot date and description in the form of a production plan
export function ProductionPlanMainFields({ plan, form, onFieldChange, disabled }) {
  return (
    <>
      <label className={LABEL_CLASS}>
        Client *
        <div className="mt-2">
          <ClientSelect
            value={form.clientId}
            onChange={(clientId) => onFieldChange("clientId", clientId)}
            placeholder="Select client"
            seedClient={plan?.clients}
            disabled={disabled}
          />
        </div>
      </label>
      <label className={LABEL_CLASS}>
        Plan name *
        <input
          value={form.planName}
          onChange={(event) => onFieldChange("planName", event.target.value)}
          placeholder="e.g. August reels"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <DatePicker
        label="Shoot date *"
        value={form.shootDate}
        onChange={(day) => onFieldChange("shootDate", day)}
        disabled={disabled}
      />
      <label className={LABEL_CLASS}>
        Description
        <textarea
          value={form.planDescription}
          onChange={(event) => onFieldChange("planDescription", event.target.value)}
          placeholder="What is this shoot for?"
          className={cn(formFieldClassName, "min-h-20 resize-y")}
          disabled={disabled}
        />
      </label>
    </>
  );
}
