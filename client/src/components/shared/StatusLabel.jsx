import { cn } from "@/lib/utils";

const DOT_CLASS = "size-2 shrink-0 rounded-full";
const BLOCK_CLASS = "h-[9px] w-[17px] first:rounded-l-full last:rounded-r-full";

// The status of something, always in words. With `steps` it shows a bar cut into blocks, of which `done` are filled and
// isWaiting marks the next one as waiting for somebody else. Without `steps` it shows a dot, coloured when isOn.
// needsYou: it waits for the person who is looking. Only that is orange
export function StatusLabel({ label, steps, done = 0, isWaiting, isOn, needsYou, className }) {
  const nextBlockClass = needsYou ? "bg-attention" : isWaiting ? "bg-brand/45" : "bg-track";
  const dotClass = needsYou ? "bg-attention" : isOn ? "bg-brand" : "bg-muted-foreground/50";

  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm [overflow-wrap:normal]", className)}>
      {steps ? (
        <span aria-hidden="true" className="inline-flex shrink-0 gap-[3px]">
          {Array.from({ length: steps }, (_, index) => (
            <span
              key={index}
              className={cn(BLOCK_CLASS, index < done ? "bg-brand" : index === done ? nextBlockClass : "bg-track")}
            />
          ))}
        </span>
      ) : (
        <span aria-hidden="true" className={cn(DOT_CLASS, dotClass)} />
      )}
      {label}
    </span>
  );
}
