import { cn } from "@/lib/utils";

const DOT_CLASS = "size-2 shrink-0 rounded-full";
const BLOCK_CLASS = "h-[9px] w-[17px] first:rounded-l-full last:rounded-r-full";

function getNextBlockClass(needsYou, isWaiting) {
  if (needsYou) return "bg-attention";
  return isWaiting ? "bg-primary/45" : "bg-track";
}

function getDotClass(needsYou, isOn) {
  if (needsYou) return "bg-attention";
  return isOn ? "bg-primary" : "bg-muted-foreground/50";
}

// The status of something, always in words. With `steps` it shows a bar cut into blocks, of which `done` are filled
// (2.5 fills two blocks and half of the third) and
// isWaiting marks the next one as waiting for somebody else. Without `steps` it shows a dot, coloured when isOn.
// needsYou: it waits for the person who is looking. Only that is orange
export function StatusLabel({ label, steps, done = 0, isWaiting, isOn, needsYou, className }) {
  const nextBlockClass = getNextBlockClass(needsYou, isWaiting);
  const dotClass = getDotClass(needsYou, isOn);

  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm [overflow-wrap:normal]", className)}>
      {steps ? (
        <span aria-hidden="true" className="inline-flex shrink-0 gap-[3px]">
          {Array.from({ length: steps }, (_, index) => (
            <span
              key={index}
              className={cn(BLOCK_CLASS, "overflow-hidden", index === Math.floor(done) ? nextBlockClass : "bg-track")}
            >
              <span className="block h-full bg-primary" style={{ width: `${Math.min(Math.max(done - index, 0), 1) * 100}%` }} />
            </span>
          ))}
        </span>
      ) : (
        <span aria-hidden="true" className={cn(DOT_CLASS, dotClass)} />
      )}
      {label}
    </span>
  );
}
