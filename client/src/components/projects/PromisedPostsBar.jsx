import { cn } from "@/lib/utils";

// A slim bar, filled as far as the promised posts are done. The line marks where today should be:
// a bar that ends before the line is behind. The numbers always stand next to it in words.
// className: another width
export function PromisedPostsBar({ promised, done, expected, className }) {
  return (
    <span aria-hidden="true" className={cn("relative block h-1.5 w-full max-w-44 rounded-full bg-track", className)}>
      <span className="block h-full rounded-full bg-primary" style={{ width: `${(done / promised) * 100}%` }} />
      <span
        className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground"
        style={{ left: `${(expected / promised) * 100}%` }}
      />
    </span>
  );
}
