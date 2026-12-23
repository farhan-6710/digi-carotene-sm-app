import { cn } from "@/lib/utils";

// One number of a post
export function ContentPostMetricCell({
  value,
  accent = false,
}) {
  return (
    <div
      className={cn(
        "font-mono text-sm whitespace-nowrap max-sm:text-left sm:text-right",
        accent ? "text-primary" : "text-foreground",
      )}
    >
      {value}
    </div>
  );
}
