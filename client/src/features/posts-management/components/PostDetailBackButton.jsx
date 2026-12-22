import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { Button } from "@/shared/ui/button";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";

/** "Back" that returns to the previous page, or to `fallbackTo` when opened directly. */
export function PostDetailBackButton({ fallbackTo, label }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2 text-muted-foreground"
      onClick={() => navigateBackOrFallback(navigate, location, fallbackTo)}
    >
      <ArrowLeft aria-hidden="true" />
      {label}
    </Button>
  );
}
