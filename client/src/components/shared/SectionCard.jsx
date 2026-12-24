import { cn } from "@/lib/utils";

// A card for one part of a record, such as the subtasks of a task. count: small text after the title, such as "2 of 5 done".
// aside: what stands on the right of the title. Without children the card is only one low row, so an empty part takes
// little room: say in description what is missing
export function SectionCard({ title, count, description, aside, children }) {
  return (
    <section aria-label={title} className="min-w-0 raised-card">
      <div className={cn("flex min-h-13 items-center justify-between gap-3 px-4 sm:px-5", children ? "pt-3 pb-2" : "py-3")}>
        <div className="min-w-0">
          <h2 className="section-title">
            {title}
            {count ? <span className="ml-2 text-sm font-normal whitespace-nowrap text-muted-foreground tabular-nums">{count}</span> : null}
          </h2>
          {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {aside}
      </div>
      {children ? <div className="space-y-3 px-4 pb-4 sm:px-5">{children}</div> : null}
    </section>
  );
}
