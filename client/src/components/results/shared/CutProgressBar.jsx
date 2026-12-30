import { cn } from "@/lib/utils";

const BLOCKS = 10;

// How far something is, as the cut bar of the brand over the full width. The block it works on pulses
export function CutProgressBar({ percent, label }) {
  const done = (percent / 100) * BLOCKS;

  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="flex gap-1">
      {Array.from({ length: BLOCKS }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-2.5 flex-1 overflow-hidden bg-track first:rounded-l-full last:rounded-r-full",
            index === Math.floor(done) && "bg-primary/35 motion-safe:animate-pulse",
          )}
        >
          <span
            className="block h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${Math.min(Math.max(done - index, 0), 1) * 100}%` }}
          />
        </span>
      ))}
    </div>
  );
}
