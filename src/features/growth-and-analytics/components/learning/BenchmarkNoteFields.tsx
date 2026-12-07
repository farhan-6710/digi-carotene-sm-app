import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import type { BenchmarkFormSectionProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { Input } from "@/shared/ui/input";

/** Client agreement fields (client target only) and the reason note. */
export function BenchmarkNoteFields({ values, onFieldChange }: BenchmarkFormSectionProps) {
  const { mode, agreedWith, agreedOn, reason } = values;

  return (
    <>
      {mode === "client_target" ? (
        <section className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
          <LearningFormField label="Agreed with" htmlFor="agreed-with">
            <Input
              id="agreed-with"
              value={agreedWith}
              onChange={(e) => onFieldChange("agreedWith", e.target.value)}
              placeholder="Client contact name"
            />
          </LearningFormField>
          <LearningFormField label="Agreed on" htmlFor="agreed-on">
            <Input
              id="agreed-on"
              type="date"
              value={agreedOn}
              onChange={(e) => onFieldChange("agreedOn", e.target.value)}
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
