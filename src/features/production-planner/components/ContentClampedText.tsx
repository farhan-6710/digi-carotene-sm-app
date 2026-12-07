import type { ContentClampedTextProps } from "@/features/production-planner/types/contentCard";

/** Multi-line text cut to `lines` lines unless `expand` is set. */
export function ContentClampedText({ text, lines, expand }: ContentClampedTextProps) {
  return (
    <p
      className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap"
      style={
        expand ? undefined : { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }
      }
    >
      {text}
    </p>
  );
}
