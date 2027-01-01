import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";

// The link on the right of a card's title, to the page behind the card
export function CardLink({ to, children }) {
  return (
    <Link to={to} className="relative touch-area inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </Link>
  );
}
