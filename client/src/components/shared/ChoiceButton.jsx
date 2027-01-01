import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// A small button of a group in which one is chosen, such as a time or a month. The teal slides to the chosen one.
// indicatorId: the same for all buttons of the group. The group says what is chosen with aria-pressed or its own role
export function ChoiceButton({ isChosen, indicatorId, variant = "outline", className, children, ...props }) {
  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      className={cn("isolate", className, isChosen && "text-primary-foreground")}
      {...props}
    >
      {isChosen ? <SlidingTabIndicator id={indicatorId} className="-inset-px raised-primary" /> : null}
      {children}
    </Button>
  );
}
