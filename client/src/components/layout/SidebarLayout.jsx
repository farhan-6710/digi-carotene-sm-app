import { useRef, useState } from "react";
import { Menu } from "lucide-react";
import { motion } from "framer-motion";

import { startsWithCompactSidebar } from "@/utils/settings/settingsPreferences";
import { HeaderAccountMenu } from "@/components/layout/HeaderAccountMenu";
import {
  MobileSidebar,
  Sidebar,
} from "@/components/layout/Sidebar";
import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { ThemeModeToggle } from "@/components/shared/ThemeModeToggle";
import { PageTransition } from "@/components/layout/PageTransition";
import { PageTransitionProvider } from "@/providers/PageTransitionProvider";
import { HEADER_MOTION } from "@/constants/layout/pageMotion";
import { Button } from "@/components/ui/button";

// The frame of both portals: sidebar, header and the open page. On a phone the sidebar is a menu
export function SidebarLayout({
  sidebarConfig,
  accountPath,
  settingsPath,
  headerCenter,
  headerActions,
  mobileNavDescription,
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(startsWithCompactSidebar);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const mainRef = useRef(null);

  return (
    <PageTransitionProvider>
      <div className="fixed inset-0 flex w-full overflow-hidden bg-background text-foreground">
        <Sidebar config={sidebarConfig} collapsed={isSidebarCollapsed} />

        <div className="grid min-h-0 min-w-0 w-full flex-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden">
          <motion.header
            {...HEADER_MOTION}
            className="flex h-16 w-full shrink-0 items-center gap-4 border-b border-border bg-card px-4 sm:px-6"
          >
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border md:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              aria-label={
                isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              className="hidden size-9 items-center justify-center rounded-xl md:inline-flex"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>

            <div className="min-w-0 flex-1 items-center gap-4 hidden sm:flex">
              <HeaderSearch
                nav={sidebarConfig.nav}
                placeholder={
                  sidebarConfig.searchPlaceholder ?? "Search navigation..."
                }
              />
              {headerCenter}
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden sm:block">
                <ThemeModeToggle />
              </div>
              {headerActions}
              {accountPath ? (
                <HeaderAccountMenu
                  accountPath={accountPath}
                  settingsPath={settingsPath}
                />
              ) : null}
            </div>
          </motion.header>

          <PageTransition
            mainRef={mainRef}
            className="min-h-0 w-full min-w-0 overflow-x-hidden overflow-y-auto px-4 py-6 scrollbar-gutter-stable sm:px-6 lg:px-8"
          />
        </div>
      </div>

      <MobileSidebar
        config={sidebarConfig}
        open={isMobileNavOpen}
        onOpenChange={setIsMobileNavOpen}
        sheetDescription={mobileNavDescription}
      />
    </PageTransitionProvider>
  );
}
