import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

const BLOCK_CLASS = "h-1.5 w-4 overflow-hidden first:rounded-l-full last:rounded-r-full";

function getNextBlockClass(needsYou, isWaiting) {
  if (needsYou) return "bg-warning";
  return isWaiting ? "bg-primary/45" : "bg-track";
}

// The status of something, always in words. With `steps` a small bar cut into blocks stands beside the words, of which
// `done` are filled (2.5 fills two blocks and half of the third) and isWaiting marks the next one as waiting for
// somebody else. Without `steps` it is a badge, green when isOn.
// needsYou: it waits for the person who is looking. Only that is amber
export function StatusLabel({ label, steps, done = 0, isWaiting, isOn, needsYou, className }) {
  if (!steps) {
    return (
      <span className={cn("inline-flex min-w-0", className)}>
        <StatusBadge label={label} isOn={isOn} needsYou={needsYou} />
      </span>
    );
  }

  const nextBlockClass = getNextBlockClass(needsYou, isWaiting);
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm [overflow-wrap:normal]", className)}>
      <span aria-hidden="true" className="inline-flex shrink-0 gap-0.5">
        {Array.from({ length: steps }, (_, index) => (
          <span key={index} className={cn(BLOCK_CLASS, index === Math.floor(done) ? nextBlockClass : "bg-track")}>
            <span className="block h-full bg-primary" style={{ width: `${Math.min(Math.max(done - index, 0), 1) * 100}%` }} />
          </span>
        ))}
      </span>
      {label}
    </span>
  );
}

// A long status goes to a second line. The neutral one takes the colour of the text around it, such as red for "Rejected"
function StatusBadge({ label, isOn, needsYou }) {
  const shape = "h-auto min-h-5.5 w-auto shrink py-px whitespace-normal";
  if (needsYou) return <Badge variant="warning-light" className={shape}>{label}</Badge>;
  if (isOn) return <Badge variant="success-light" className={shape}>{label}</Badge>;
  return <Badge variant="neutral-light" className={cn(shape, "text-inherit")}>{label}</Badge>;
}
