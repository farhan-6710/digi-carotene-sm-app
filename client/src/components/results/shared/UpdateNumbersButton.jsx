import { RefreshCw } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// Loads the newest numbers of the account. On a phone only the icon
export function UpdateNumbersButton({ isUpdating, onClick }) {
  return (
    <Button type="button" variant="outline" disabled={isUpdating} onClick={onClick}>
      {isUpdating ? <LoadingSpinner size="sm" className="text-current" /> : <RefreshCw aria-hidden="true" />}
      <span className="sr-only sm:not-sr-only">Update numbers</span>
    </Button>
  );
}
