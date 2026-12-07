import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import type { PostDetailBackButtonProps } from "@/features/posts-management/types/components";
import { Button } from "@/shared/ui/button";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";

/** "Back" that returns to the previous page, or to `fallbackTo` when opened directly. */
export function PostDetailBackButton({ fallbackTo, label }: PostDetailBackButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Button
      type="button"
      variant="outline"
      className="rounded-full"
      onClick={() => navigateBackOrFallback(navigate, location, fallbackTo)}
    >
      <ArrowLeft className="mr-2 size-4" />
      {label}
    </Button>
  );
}
