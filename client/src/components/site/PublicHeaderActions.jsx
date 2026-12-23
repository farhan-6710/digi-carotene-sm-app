import { ArrowRight, LayoutDashboard } from "lucide-react";
import { Link } from "react-router";

import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { AUTH_DASHBOARD_LINK } from "@/constants/site/nav";
import { Button } from "@/components/ui/button";

// The theme button and the button to the portal in the public header
export function PublicHeaderActions() {
  return (
    <div className="hidden items-center gap-3 md:flex">
      <ThemeModeToggle />
      <Button
        asChild
        className="rounded-full shadow-floating transition-all duration-300 hover:shadow-primary/20"
      >
        <Link to={AUTH_DASHBOARD_LINK.to} className="flex items-center gap-1.5">
          <LayoutDashboard className="size-4" />
          {AUTH_DASHBOARD_LINK.label}
          <ArrowRight className="size-3.5" />
        </Link>
      </Button>
    </div>
  );
}
