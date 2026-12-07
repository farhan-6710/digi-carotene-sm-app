import type { GrowthDetailPagerProps } from "@/features/growth-and-analytics/types/detailComponents";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { Button } from "@/shared/ui/button";

/** "Prev / Next {entity}" buttons on detail pages; disabled when there is no neighbour. */
export function GrowthDetailPager({ entity, previousHref, nextHref }: GrowthDetailPagerProps) {
  return (
    <div className="flex items-center gap-2">
      {previousHref ? (
        <BackLinkButton to={previousHref} label={`Prev ${entity}`} />
      ) : (
        <Button variant="outline" className="rounded-full" disabled>
          <ArrowLeft className="mr-2 size-4" />
          Prev {entity}
        </Button>
      )}
      {nextHref ? (
        <Button asChild variant="outline" className="rounded-full">
          <Link to={nextHref}>
            Next {entity}
            <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" className="rounded-full" disabled>
          Next {entity}
          <ArrowRight className="ml-2 size-4" />
        </Button>
      )}
    </div>
  );
}
