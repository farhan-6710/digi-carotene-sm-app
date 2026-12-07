import type { GrowthRefetchButtonProps } from "@/features/growth-and-analytics/types/components";
import { Button } from "@/shared/ui/button";

/** "Refetch data" button in growth page filter bars. */
export function GrowthRefetchButton({ disabled, onClick }: GrowthRefetchButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full rounded-full sm:w-auto"
      disabled={disabled}
      onClick={onClick}
    >
      Refetch data
    </Button>
  );
}
