import { cn } from "@/lib/utils";

// A card with a header bar above an inset panel:
// <Frame> <FrameHeader> <FrameTitle /> <FrameDescription /> </FrameHeader> <FramePanel /> </Frame>
// Several panels stand below each other. For rows that reach the edge, give the panel `p-0`
function Frame({ className, ...props }) {
  return (
    <div
      data-slot="frame"
      className={cn("relative flex min-w-0 flex-col rounded-xl border bg-muted/50 bg-clip-padding", className)}
      {...props}
    />
  );
}

// The panel lies on the border of the frame (-mx-px, -mb-px), so that the two lines are one
function FramePanel({ className, ...props }) {
  return (
    <div
      data-slot="frame-panel"
      className={cn("relative -mx-px grow overflow-hidden rounded-xl border bg-card p-card first:-mt-px last:-mb-px", className)}
      {...props}
    />
  );
}

// className "flex-row items-center justify-between" puts a button on the right of the title
function FrameHeader({ className, ...props }) {
  return <header data-slot="frame-header" className={cn("flex flex-col px-card py-2.5", className)} {...props} />;
}

function FrameTitle({ className, ...props }) {
  return <h2 data-slot="frame-title" className={cn("section-title", className)} {...props} />;
}

function FrameDescription({ className, ...props }) {
  return <p data-slot="frame-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

function FrameFooter({ className, ...props }) {
  return <footer data-slot="frame-footer" className={cn("flex flex-col px-card py-2.5", className)} {...props} />;
}

export { Frame, FramePanel, FrameHeader, FrameTitle, FrameDescription, FrameFooter };
