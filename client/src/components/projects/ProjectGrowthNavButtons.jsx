import { Link } from "react-router";
import { BarChart3, Megaphone } from "lucide-react";

import { Button } from "@/components/ui/button";

// Links to this project's client in Social media and Ads.
export function ProjectGrowthNavButtons({ contentPerformanceHref, campaignAnalyticsHref }) {
  return (
    <>
      {contentPerformanceHref ? (
        <Button asChild size="sm" variant="ghost">
          <Link to={contentPerformanceHref}>
            <BarChart3 aria-hidden="true" />
            Social media posts
          </Link>
        </Button>
      ) : null}
      {campaignAnalyticsHref ? (
        <Button asChild size="sm" variant="ghost">
          <Link to={campaignAnalyticsHref}>
            <Megaphone aria-hidden="true" />
            Ads
          </Link>
        </Button>
      ) : null}
    </>
  );
}
