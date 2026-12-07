import type { CustomReportSectionProps } from "@/features/growth-and-analytics/types/customReportComponents";

/** Numbered step of the custom report form: title, helper text, then the control. */
export function CustomReportSection({ title, description, children }: CustomReportSectionProps) {
  return (
    <section>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mb-3 text-xs text-muted-foreground">
        {description}
      </p>
      {children}
    </section>
  );
}
