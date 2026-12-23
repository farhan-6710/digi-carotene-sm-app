import { Link } from "react-router";
import { BarChart3, Megaphone } from "lucide-react";

import { Button } from "@/components/ui/button";

// Links to this project's client in Social media and Ads. On a phone only icons
export function ProjectGrowthNavButtons({ contentPerformanceHref, campaignAnalyticsHref }) {
  return (
    <>
      {contentPerformanceHref ? (
        <Button asChild variant="ghost">
          <Link to={contentPerformanceHref}>
            <BarChart3 aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Social media posts</span>
          </Link>
        </Button>
      ) : null}
      {campaignAnalyticsHref ? (
        <Button asChild variant="ghost">
          <Link to={campaignAnalyticsHref}>
            <Megaphone aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Ads</span>
          </Link>
        </Button>
      ) : null}
    </>
  );
}
