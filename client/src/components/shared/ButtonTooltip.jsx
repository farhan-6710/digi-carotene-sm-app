import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// A click also moves the focus, for example into a sheet that opens. Only the keyboard shows the name on focus
function onlyForKeyboard(event) {
  if (!event.currentTarget.matches(":focus-visible")) event.preventDefault();
}

// Shows the name of an icon button or link next to it, on hover and on keyboard focus. Without a label it shows nothing.
// A Button with only an icon has it already
export function ButtonTooltip({ label, side = "bottom", children }) {
  return (
    // Closed as soon as the pointer leaves. Otherwise a link without a label stays open, and shows its label later
    <TooltipProvider disableHoverableContent>
      <Tooltip>
        <TooltipTrigger asChild onFocus={onlyForKeyboard}>{children}</TooltipTrigger>
        {label ? (
          <TooltipContent side={side} sideOffset={8}>
            {label}
          </TooltipContent>
        ) : null}
      </Tooltip>
    </TooltipProvider>
  );
}
