import { useRowLink } from "@/hooks/shared/useRowLink";
import { cn } from "@/lib/utils";

// A row of a DataTable, with one cell for every column. className: the columns, such as the gridClass of the table.
// With `to` a click opens that page. Buttons and links inside it then use `stopRowClick`
export function DataTableRow({ to, className, style, children }) {
  const rowLink = useRowLink(to);

  return (
    <div
      {...(to ? rowLink : null)}
      className={cn(
        "grid items-center gap-4 px-card py-2.5 transition-colors hover:bg-accent/50",
        // A ticked row is light teal
        "has-[[role=checkbox][aria-checked=true]]:bg-chosen has-[[role=checkbox][aria-checked=true]]:hover:bg-chosen",
        to && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}
