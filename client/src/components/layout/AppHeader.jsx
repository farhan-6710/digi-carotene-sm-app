import { PanelLeft, Plus } from "lucide-react";
import { Link } from "react-router";

import { AppHeaderAccountMenu } from "@/components/layout/AppHeaderAccountMenu";
import { NewMenu } from "@/components/layout/NewMenu";
import { AppHeaderNotifications } from "@/components/notifications/AppHeaderNotifications";
import { FadeIn } from "@/components/shared/FadeIn";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { AppHeaderSearch } from "@/components/search/AppHeaderSearch";
import { Button } from "@/components/ui/button";
import { BRAND } from "@brand";

// The top of every page: search, New, light or dark, notifications and your account. On a phone New is in the bar at the bottom.
// New is only for the team
export function AppHeader({
  homePath,
  search,
  accountPath,
  settingsPath,
  hasNewMenu,
  notificationsPath,
  isSidebarCollapsed,
  onToggleSidebar,
}) {
  return (
    <FadeIn as="header" kind="header" className="flex h-14 shrink-0 items-center gap-controls border-b bg-card px-4 sm:px-6">
      <Link to={homePath} className="mr-1 shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden">
        <img src={BRAND.logo.mark} alt={`${BRAND.name}, start page`} className="h-7 w-auto" />
      </Link>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="-ml-2 hidden md:inline-flex"
        aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={onToggleSidebar}
      >
        <PanelLeft aria-hidden="true" />
      </Button>

      <AppHeaderSearch {...search} />

      <div className="flex shrink-0 items-center gap-controls md:ml-auto">
        {hasNewMenu ? (
          <NewMenu align="end">
            <Button type="button" variant="outline" className="hidden md:inline-flex">
              <Plus aria-hidden="true" />
              New
            </Button>
          </NewMenu>
        ) : null}
        <ThemeModeToggle variant="outline" />
        <AppHeaderNotifications path={notificationsPath} />
        <AppHeaderAccountMenu accountPath={accountPath} settingsPath={settingsPath} />
      </div>
    </FadeIn>
  );
}
