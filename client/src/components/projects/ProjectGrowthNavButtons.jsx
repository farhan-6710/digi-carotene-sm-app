import { Link } from "react-router";
import { BarChart3, Megaphone } from "lucide-react";

import { Button } from "@/components/ui/button";

// Links to this project's client in Social media and Ads. On a phone only icons
export function ProjectGrowthNavButtons({ socialMediaHref, adsHref }) {
  return (
    <>
      {socialMediaHref ? (
        <Button asChild variant="outline">
          <Link to={socialMediaHref}>
            <BarChart3 aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Social media posts</span>
          </Link>
        </Button>
      ) : null}
      {adsHref ? (
        <Button asChild variant="outline">
          <Link to={adsHref}>
            <Megaphone aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Ads</span>
          </Link>
        </Button>
      ) : null}
    </>
  );
}
