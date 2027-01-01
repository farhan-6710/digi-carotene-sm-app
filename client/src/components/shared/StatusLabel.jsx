import { Badge } from "@/components/reui/badge";
import { StatusRing } from "@/components/shared/StatusRing";
import { cn } from "@/lib/utils";

// The status of something, always in words. With `steps` a small ring stands before the words, which fills up to `done`
// (2.5 of 5 fills half of it). isWaiting: the next step waits for somebody else. Without `steps` it is a badge, green when isOn.
// needsYou: it waits for the person who is looking. Only that is amber
export function StatusLabel({ label, steps, done = 0, isWaiting, isOn, needsYou, className }) {
  if (!steps) {
    return (
      <span className={cn("inline-flex min-w-0", className)}>
        <StatusBadge label={label} isOn={isOn} needsYou={needsYou} />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex min-w-0 items-start gap-1.5 text-sm [overflow-wrap:normal]", className)}>
      {/* As high as one line, so a long status keeps the ring beside its first line */}
      <span aria-hidden="true" className="flex h-lh shrink-0 items-center">
        <StatusRing steps={steps} done={done} isWaiting={isWaiting} needsYou={needsYou} />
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
