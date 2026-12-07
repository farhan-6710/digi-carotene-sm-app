import type { LearningFormFieldProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { Label } from "@/shared/ui/label";

/** Label, control and optional hint for one field in the learning drawers. */
export function LearningFormField({
  label,
  htmlFor,
  children,
  hint,
}: LearningFormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
