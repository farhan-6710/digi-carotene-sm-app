import { cn } from "@/lib/utils";

// A slim bar, filled as far as the promised posts are done, and green when all are. The line marks where today should be.
// What is missing up to the line is red. The numbers always stand next to it in words.
// className: another width
export function PromisedPostsBar({ promised, done, expected, className }) {
  const toWidth = (count) => `${(count / promised) * 100}%`;

  return (
    <span aria-hidden="true" className={cn("relative block h-1.5 w-full max-w-44 rounded-full bg-track", className)}>
      {done < expected ? (
        <span className="absolute inset-y-0 left-0 rounded-full bg-destructive/60" style={{ width: toWidth(expected) }} />
      ) : null}
      <span
        className={cn("relative block h-full rounded-full", done >= promised ? "bg-success" : "bg-primary")}
        style={{ width: toWidth(done) }}
      />
      <span
        className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground"
        style={{ left: toWidth(expected) }}
      />
    </span>
  );
}
