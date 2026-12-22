import { ComboBox } from "@/shared/components/ComboBox";
import { cn } from "@/shared/lib/utils";

/** Labelled searchable select used by the plan dialog. */
export function PlanSelectField({ label, className, ...comboProps }) {
  return (
    <div className={cn("space-y-2", className)}>
      <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
      <ComboBox {...comboProps} />
    </div>
  );
}
