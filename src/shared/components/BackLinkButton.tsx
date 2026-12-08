import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

import type { BackLinkButtonProps } from "@/shared/types/navigation";
import { Button } from "@/shared/ui/button";

/** Quiet "← Back to …" link at the top of detail pages. */
export function BackLinkButton({ to, label }: BackLinkButtonProps) {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
      <Link to={to}>
        <ArrowLeft aria-hidden="true" />
        {label}
      </Link>
    </Button>
  );
}
