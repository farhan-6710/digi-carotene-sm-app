import { PanelLeft, Plus } from "lucide-react";
import { Link } from "react-router";

import { ChatHeaderButton } from "@/components/chat/ChatHeaderButton";
import { HeaderAccountMenu } from "@/components/layout/HeaderAccountMenu";
import { NewMenu } from "@/components/layout/NewMenu";
import { NotificationsHeaderButton } from "@/components/notifications/NotificationsHeaderButton";
import { FadeIn } from "@/components/shared/FadeIn";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { HeaderSearch } from "@/components/search/HeaderSearch";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/shared/brand";

// The top of every page: search, New, light or dark, chat, notifications and your account. On a phone New is in the bar at the bottom.
// Notifications and New are only for the team
export function Header({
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

      <HeaderSearch {...search} />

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
        <ChatHeaderButton />
        {hasNotifications ? <NotificationsHeaderButton /> : null}
        <HeaderAccountMenu accountPath={accountPath} settingsPath={settingsPath} />
      </div>
    </FadeIn>
  );
}
