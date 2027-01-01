import { Frame, FrameHeader, FramePanel, FrameTitle } from "@/components/reui/frame";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

// Chart cards while loading; two or more sit side by side on large screens.
export function ChartSkeleton({ count = 1, chartClassName = "h-64" }) {
  return (
    <LoadingSkeleton>
      <div className={cn("grid gap-section", count > 1 && "lg:grid-cols-2")}>
        {Array.from({ length: count }, (_, index) => (
          <Frame key={index}>
            <FrameHeader>
              <FrameTitle>Chart title here</FrameTitle>
            </FrameHeader>
            <FramePanel>
              <div className={cn("rounded-lg", chartClassName)} />
            </FramePanel>
          </Frame>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
