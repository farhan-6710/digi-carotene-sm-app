import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Shows the name of an icon button or link next to it, on hover and on keyboard focus. Without a label it shows nothing
export function ButtonTooltip({ label, side = "bottom", children }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        {label ? (
          <TooltipContent side={side} sideOffset={8}>
            {label}
          </TooltipContent>
        ) : null}
      </Tooltip>
    </TooltipProvider>
  );
}
