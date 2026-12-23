import { ComboBox } from "@/components/shared/ComboBox";
import { cn } from "@/lib/utils";

// A list to pick from, with its label, in the production plan form
export function PlanSelectField({ label, className, ...comboProps }) {
  return (
    <div className={cn("space-y-2", className)}>
      <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
      <ComboBox {...comboProps} />
    </div>
  );
}
