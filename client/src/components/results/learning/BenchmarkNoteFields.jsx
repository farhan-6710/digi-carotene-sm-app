import { DatePicker } from "@/components/shared/DatePicker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/leads/leadFormOptions";

// Who agreed to a client target and when, and why the benchmark is what it is
export function BenchmarkNoteFields({ values, onFieldChange, disabled }) {
  const isManual = values.mode === "manual";

  return (
    <>
      {values.mode === "client_target" ? (
        <>
          <div className="space-y-2">
            <Label className={LEAD_FIELD_LABEL_CLASS} htmlFor="benchmark-agreed-with">Client contact</Label>
            <Input
              id="benchmark-agreed-with"
              value={values.agreed_with}
              disabled={disabled}
              placeholder="Who agreed to the target"
              onChange={(event) => onFieldChange("agreed_with", event.target.value)}
            />
          </div>
          <DatePicker
            label="Agreement date"
            value={values.agreed_on}
            onChange={(day) => onFieldChange("agreed_on", day)}
            clearable
            onClear={() => onFieldChange("agreed_on", "")}
            disabled={disabled}
          />
        </>
      ) : null}

      <div className="space-y-2">
        <Label className={LEAD_FIELD_LABEL_CLASS} htmlFor="benchmark-reason">{isManual ? "Reason *" : "Reason"}</Label>
        <Input
          id="benchmark-reason"
          value={values.reason}
          disabled={disabled}
          placeholder="Best month before the Diwali offer ended"
          onChange={(event) => onFieldChange("reason", event.target.value)}
        />
        {isManual ? <p className="text-xs text-muted-foreground">Targets that are typed in need a reason.</p> : null}
      </div>
    </>
  );
}
