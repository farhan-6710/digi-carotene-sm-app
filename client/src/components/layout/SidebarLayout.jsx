import { useState } from "react";
import { m } from "framer-motion";
import { Outlet } from "react-router";

import { Header } from "@/components/layout/Header";
import { PhoneBar } from "@/components/layout/PhoneBar";
import { MobileSidebar, Sidebar } from "@/components/layout/Sidebar";
import { useScrollPosition } from "@/hooks/layout/useScrollPosition";
import { startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";

// The frame of both portals: sidebar, header, the open page and, on a phone, the bar at the bottom.
// portalName: the small text under the logo. phoneBar: the addresses in that bar. newMenu: true shows the New button. header: what Header needs
export function SidebarLayout({ homePath, portalName, sidebar, phoneBar, newMenu = false, header }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(startsWithCompactSidebar);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const scrollPosition = useScrollPosition();
  const sidebarProps = { homePath, portalName, accountPath: header.accountPath, sidebar };

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <Sidebar {...sidebarProps} isCollapsed={isSidebarCollapsed} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          {...header}
          homePath={homePath}
          hasNewMenu={newMenu}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        {/* layoutScroll: sliding tabs count with the scroll position. relative: hidden texts for screen readers stay inside */}
        {/* On a phone the end of the page stays free of the New button, which stands above the bar */}
        <m.main
          layoutScroll
          {...scrollPosition}
          className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pt-6 pb-14 sm:px-6 md:pb-6 lg:px-8"
        >
          <Outlet />
        </m.main>
        <PhoneBar
          links={phoneBar.map((to) => sidebar.flatMap((group) => group.links).find((link) => link.to === to)).filter(Boolean)}
          hasNewMenu={newMenu}
          onOpenMenu={() => setIsMenuOpen(true)}
        />
      </div>

      <MobileSidebar {...sidebarProps} open={isMenuOpen} onOpenChange={setIsMenuOpen} />
    </div>
  );
}
