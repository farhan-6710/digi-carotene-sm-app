import type { ContentDetailFieldProps } from "@/features/production-planner/types/contentCard";

/** A labelled detail: the input while editing, else the value or an italic "empty" note. */
export function ContentDetailField({ label, editing, input, view, emptyText }: ContentDetailFieldProps) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      {editing ? input : view || <p className="text-sm text-muted-foreground/60 italic">{emptyText}</p>}
    </div>
  );
}
