import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { goBack } from "@/utils/shared/goBack";

// "Back" that returns to the previous page, or to `fallbackTo` when opened directly.
export function PostDetailBackButton({ fallbackTo, label }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2 text-muted-foreground"
      onClick={() => goBack(navigate, location, fallbackTo)}
    >
      <ArrowLeft aria-hidden="true" />
      {label}
    </Button>
  );
}
