import type { DetailRowProps } from "@/features/posts-management/types/components";

/** Label above a multi-line value (scripts, notes) in the post content card. */
export function PostDetailBlock({ label, value }: DetailRowProps) {
  return (
    <div className="space-y-1.5 px-5 py-3 sm:px-6">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      <div className="text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">{value}</div>
    </div>
  );
}
