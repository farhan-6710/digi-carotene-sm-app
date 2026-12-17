import type { DetailRowProps } from "@/features/posts-management/types/components";

/** Label on the left, value on the right — one row of a detail card. */
export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-3 sm:px-6">
      <span className="shrink-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <span className="min-w-0 text-right text-sm font-medium break-words text-foreground">{value}</span>
    </div>
  );
}
