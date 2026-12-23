import { FollowUpRow } from "@/components/crm/FollowUpRow";
import { FOLLOW_UPS_SECTION_STYLE } from "@/constants/crm/followUps";
import { buildFollowUpSections } from "@/utils/crm/followUpsUtils";
import { cn } from "@/lib/utils";

// The work of the day in cards. The parts without work share one "Clear" line
export function FollowUpsSections(props) {
  const sections = buildFollowUpSections(props);
  const busy = sections.filter((section) => section.rows.length > 0);
  const clear = sections.filter((section) => section.rows.length === 0);

  return (
    <div className="space-y-4">
      {busy.map((section) => {
        const { icon: Icon, className } = FOLLOW_UPS_SECTION_STYLE[section.id];
        return (
          <section key={section.id} className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center gap-2.5 border-b border-border px-4 py-2.5 sm:px-5">
              <span className={cn("flex size-7 items-center justify-center rounded-full", className)}>
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                {section.rows.length}
              </span>
            </div>
            <ul className="divide-y divide-border/60">
              {section.rows.map((row) => (
                <FollowUpRow key={row.id} row={row} />
              ))}
            </ul>
          </section>
        );
      })}
      {clear.length > 0 ? (
        <p className="px-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Clear:</span> {clear.map((section) => section.title).join(" · ")}
        </p>
      ) : null}
    </div>
  );
}
