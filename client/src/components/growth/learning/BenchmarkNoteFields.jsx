import { LearningFormField } from "@/components/growth/learning/LearningFormField";
import { Input } from "@/components/ui/input";

/** Client agreement fields (client target only) and the reason note. */
export function BenchmarkNoteFields({ values, onFieldChange }) {
  const { mode, agreed_with, agreed_on, reason } = values;

  return (
    <>
      {mode === "client_target" ? (
        <section className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
          <LearningFormField label="Agreed with" htmlFor="agreed-with">
            <Input
              id="agreed-with"
              value={agreed_with}
              onChange={(e) => onFieldChange("agreed_with", e.target.value)}
              placeholder="Client contact name"
            />
          </LearningFormField>
          <LearningFormField label="Agreed on" htmlFor="agreed-on">
            <Input
              id="agreed-on"
              type="date"
              value={agreed_on}
              onChange={(e) => onFieldChange("agreed_on", e.target.value)}
            />
          </LearningFormField>
        </section>
      ) : null}

      <LearningFormField
        label={mode === "manual" ? "Reason / note *" : "Reason / note"}
        htmlFor="bench-reason"
        hint={
          mode === "manual"
            ? "Required for manual benchmarks."
            : "Optional context for the team."
        }
      >
        <Input
          id="bench-reason"
          value={reason}
          onChange={(e) => onFieldChange("reason", e.target.value)}
          placeholder="e.g. Best month before the Diwali offer ended"
        />
      </LearningFormField>
    </>
  );
}
