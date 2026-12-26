import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

// The link on the right of a card's title, to the page behind the card
export function DashboardCardLink({ to, children }) {
  return (
    <Link to={to} className="relative touch-area inline-flex shrink-0 items-center gap-1 text-sm text-primary hover:underline">
      {children}
      <ArrowUpRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
