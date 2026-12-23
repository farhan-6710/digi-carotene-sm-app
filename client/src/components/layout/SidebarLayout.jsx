import { useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";

import { Header } from "@/components/layout/Header";
import { PhoneBar } from "@/components/layout/PhoneBar";
import { MobileSidebar, Sidebar } from "@/components/layout/Sidebar";
import { startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";

// The frame of both portals: sidebar, header, the open page and, on a phone, the bar at the bottom.
// phoneBar: the addresses in that bar. newMenu: true shows the New button. header: what Header needs
export function SidebarLayout({ homePath, portalLabel, sidebar, phoneBar, newMenu = false, header }) {
  const { pathname } = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(startsWithCompactSidebar);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mainRef = useRef(null);
  const sidebarProps = { homePath, portalLabel, sidebar };

  // A new page starts at the top
  useLayoutEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-background pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-foreground">
      <Sidebar {...sidebarProps} isCollapsed={isSidebarCollapsed} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          {...header}
          homePath={homePath}
          hasNewMenu={newMenu}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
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
