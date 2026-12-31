import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";

// The arrows to the campaign, ad set, ad or post before and after this one. At the end of the list an arrow is grey,
// so the other one never moves
export function PreviousNextButtons({ entity, previousHref, nextHref }) {
  const arrows = [
    { label: `Previous ${entity}`, href: previousHref, Icon: ChevronLeft },
    { label: `Next ${entity}`, href: nextHref, Icon: ChevronRight },
  ];

  return arrows.map(({ label, href, Icon }) =>
    href ? (
      <Button key={label} asChild variant="outline" size="icon">
        <Link to={href} aria-label={label}>
          <Icon aria-hidden="true" />
        </Link>
      </Button>
    ) : (
      <Button key={label} type="button" variant="outline" size="icon" aria-label={label} disabled>
        <Icon aria-hidden="true" />
      </Button>
    ),
  );
}
