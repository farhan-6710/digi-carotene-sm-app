import type { MobileColumnLabelProps } from "@/shared/types/navigation";

/** Column name shown above a cell only on small screens, where table headers are hidden. */
export function MobileColumnLabel({ label }: MobileColumnLabelProps) {
  return (
    <span className="mb-1 block text-xs font-semibold tracking-wider text-muted-foreground sm:hidden">{label}</span>
  );
}
