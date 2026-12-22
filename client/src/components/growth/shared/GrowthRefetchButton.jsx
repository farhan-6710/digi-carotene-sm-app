import { Button } from "@/components/ui/button";

/** "Refetch data" button in growth page filter bars. */
export function GrowthRefetchButton({ disabled, onClick }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full sm:w-auto"
      disabled={disabled}
      onClick={onClick}
    >
      Refetch data
    </Button>
  );
}
