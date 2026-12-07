import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

import type { BackLinkButtonProps } from "@/shared/types/navigation";
import { Button } from "@/shared/ui/button";

/** Outlined "← Back to …" link used at the top of detail pages. */
export function BackLinkButton({ to, label }: BackLinkButtonProps) {
  return (
    <Button asChild variant="outline" className="rounded-full">
      <Link to={to}>
        <ArrowLeft className="mr-2 size-4" />
        {label}
      </Link>
    </Button>
  );
}
