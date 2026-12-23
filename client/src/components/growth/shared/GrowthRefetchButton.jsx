import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

// Loads the newest numbers of the account. On a phone only the icon
export function GrowthRefetchButton({ disabled, onClick }) {
  return (
    <Button type="button" variant="outline" disabled={disabled} onClick={onClick}>
      <RefreshCw aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Update numbers</span>
    </Button>
  );
}
