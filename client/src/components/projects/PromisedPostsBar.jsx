import { cn } from "@/lib/utils";

const BLOCKS = 10;

// A bar cut into blocks, filled as far as the promised posts are done. The line marks where today should be:
// a bar that ends before the line is behind. The numbers always stand next to it in words.
// className: another width
export function PromisedPostsBar({ promised, done, expected, className }) {
  return (
    <span aria-hidden="true" className={cn("relative flex w-full max-w-44 gap-[3px]", className)}>
      {Array.from({ length: BLOCKS }, (_, index) => {
        const filled = Math.min(1, Math.max(0, (done / promised) * BLOCKS - index));
        return (
          <span key={index} className="h-[9px] flex-1 overflow-hidden bg-track first:rounded-l-full last:rounded-r-full">
            <span className="block h-full bg-primary" style={{ width: `${filled * 100}%` }} />
          </span>
        );
      })}
      <span
        className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-foreground"
        style={{ left: `${(expected / promised) * 100}%` }}
      />
    </span>
  );
}
