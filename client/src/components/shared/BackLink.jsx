import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";

// The quiet "Back to …" link above a page title. PageHeader shows it for its `back`
export function BackLink({ to, label, onClick }) {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
      <Link to={to} onClick={onClick}>
        <ArrowLeft aria-hidden="true" />
        {label}
      </Link>
    </Button>
  );
}
