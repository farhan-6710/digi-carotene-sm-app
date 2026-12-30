import { PanelLeft, Plus } from "lucide-react";
import { Link } from "react-router";

import { AppHeaderAccountMenu } from "@/components/layout/AppHeaderAccountMenu";
import { NewMenu } from "@/components/layout/NewMenu";
import { AppHeaderNotifications } from "@/components/notifications/AppHeaderNotifications";
import { FadeIn } from "@/components/shared/FadeIn";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { AppHeaderSearch } from "@/components/search/AppHeaderSearch";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/shared/brand";

// The top of every page: search, New, light or dark, notifications and your account. On a phone New is in the bar at the bottom.
// Notifications and New are only for the team
export function AppHeader({
  homePath,
  search,
  accountPath,
  settingsPath,
  hasNewMenu,
  hasNotifications,
  isSidebarCollapsed,
  onToggleSidebar,
}) {
  return (
    <FadeIn as="header" kind="header" className="flex h-16 shrink-0 items-center gap-2 border-b bg-card px-4 sm:px-6">
      <Link to={homePath} className="mr-1 shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden">
        <img src={BRAND.logo.mark} alt={`${BRAND.name}, start page`} className="h-8 w-auto" />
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

      <div className="flex shrink-0 items-center gap-2 md:ml-auto">
        {hasNewMenu ? (
          <NewMenu align="end">
            <Button type="button" variant="accent" className="hidden md:inline-flex">
              <Plus aria-hidden="true" />
              New
            </Button>
          </NewMenu>
        ) : null}
        <ThemeModeToggle variant="outline" />
        {hasNotifications ? <AppHeaderNotifications /> : null}
        <AppHeaderAccountMenu accountPath={accountPath} settingsPath={settingsPath} />
      </div>
    </FadeIn>
  );
}
