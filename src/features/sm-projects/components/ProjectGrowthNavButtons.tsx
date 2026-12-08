import { Link } from "react-router";
import { BarChart3, Megaphone } from "lucide-react";

import type { ProjectGrowthNavButtonsProps } from "@/features/sm-projects/types/projectDetail";
import { Button } from "@/shared/ui/button";

/** Links to this project's client in Growth (content and campaigns). */
export function ProjectGrowthNavButtons({ contentPerformanceHref, campaignAnalyticsHref }: ProjectGrowthNavButtonsProps) {
  return (
    <>
      {contentPerformanceHref ? (
        <Button asChild size="sm" variant="ghost">
          <Link to={contentPerformanceHref}>
            <BarChart3 aria-hidden="true" />
            Content performance
          </Link>
        </Button>
      ) : null}
      {campaignAnalyticsHref ? (
        <Button asChild size="sm" variant="ghost">
          <Link to={campaignAnalyticsHref}>
            <Megaphone aria-hidden="true" />
            Campaign analytics
          </Link>
        </Button>
      ) : null}
    </>
  );
}
