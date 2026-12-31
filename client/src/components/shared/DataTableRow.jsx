import { useRowLink } from "@/hooks/shared/useRowLink";
import { cn } from "@/lib/utils";

// A table row that opens `to` when it is clicked. Buttons and links inside it use `stopRowClick`
export function DataTableRow({ to, className, children }) {
  const rowLink = useRowLink(to);

  return (
    <div {...rowLink} className={cn("cursor-pointer transition-colors hover:bg-muted/40", className)}>
      {children}
    </div>
  );
}
