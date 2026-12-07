import type { SegmentButtonProps } from "@/features/growth-and-analytics/types/customReportComponents";
import { Button } from "@/shared/ui/button";

/** Pill toggle inside a segmented group. */
export function SegmentButton({
  label,
  active,
  onClick,
}: SegmentButtonProps) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? "default" : "ghost"}
      className="h-8 rounded-full px-3 text-xs"
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
