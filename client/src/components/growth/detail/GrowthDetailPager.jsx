import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";

// The links to the campaign, ad set, ad or post before and after this one, for those that exist
export function GrowthDetailPager({ entity, previousHref, nextHref }) {
  return (
    <>
      {previousHref ? (
        <Button asChild variant="outline" size="sm">
          <Link to={previousHref}>
            <ArrowLeft aria-hidden="true" />
            Previous {entity}
          </Link>
        </Button>
      ) : null}
      {nextHref ? (
        <Button asChild variant="outline" size="sm">
          <Link to={nextHref}>
            Next {entity}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      ) : null}
    </>
  );
}
